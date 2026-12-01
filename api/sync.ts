import { timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { list, put } from '@vercel/blob';

const USERNAME_RE = /^[a-z0-9][a-z0-9_-]{1,31}$/;
const SHA256_HEX_RE = /^[a-f0-9]{64}$/;
const MAX_BODY_BYTES = 4 * 1024 * 1024; // 4 MB safety ceiling for drawings + notes

interface CloudBackupEnvelope {
  version: 1;
  username: string;
  passcodeHash: string;
  savedAt: string;
  data: Record<string, unknown>;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function safeEqualHex(a: string, b: string): boolean {
  if (!SHA256_HEX_RE.test(a) || !SHA256_HEX_RE.test(b)) return false;
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  // Vercel's Node runtime may pre-parse req.body
  const maybeParsed = (req as IncomingMessage & { body?: unknown }).body;
  if (maybeParsed !== undefined) {
    if (typeof maybeParsed === 'string') {
      return Promise.resolve(JSON.parse(maybeParsed));
    }
    return Promise.resolve(maybeParsed);
  }

  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Backup payload exceeds 4 MB limit.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

async function fetchExistingBackup(pathname: string): Promise<CloudBackupEnvelope | null> {
  const { blobs } = await list({ prefix: pathname, limit: 5 });
  const exact = blobs.find((b) => b.pathname === pathname);
  if (!exact) return null;

  // Bust Vercel Blob CDN cache using the blob's uploadedAt timestamp
  const blobUrl = new URL(exact.url);
  const version = exact.uploadedAt
    ? new Date(exact.uploadedAt).getTime().toString()
    : Date.now().toString();
  blobUrl.searchParams.set('v', version);

  const res = await fetch(blobUrl.toString(), { cache: 'no-store' });
  if (!res.ok) return null;
  const parsed = (await res.json()) as Partial<CloudBackupEnvelope>;
  if (
    !parsed ||
    typeof parsed.passcodeHash !== 'string' ||
    typeof parsed.savedAt !== 'string' ||
    !parsed.data ||
    typeof parsed.data !== 'object'
  ) {
    return null;
  }
  return parsed as CloudBackupEnvelope;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = req.method ?? 'GET';

  // Lightweight capability probe used by Parent Settings to show Cloud Sync only on Vercel + Blob
  if (method === 'GET') {
    const probeUrl = new URL(req.url ?? '/', 'https://localhost');
    if (probeUrl.searchParams.get('check') === '1') {
      sendJson(res, 200, { available: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
      return;
    }
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    sendJson(res, 503, {
      error:
        'Vercel Blob is not configured yet. Connect a Blob store in your Vercel project (Storage → Blob) to enable cloud sync.',
    });
    return;
  }

  const rawPasscodeHeader = req.headers['x-sync-passcode'];
  const passcodeHash =
    typeof rawPasscodeHeader === 'string' ? rawPasscodeHeader.trim().toLowerCase() : '';

  if (!SHA256_HEX_RE.test(passcodeHash)) {
    sendJson(res, 400, { error: 'Missing or invalid sync passcode header.' });
    return;
  }

  try {
    if (method === 'GET') {
      const url = new URL(req.url ?? '/', 'https://localhost');
      const username = (url.searchParams.get('username') ?? '').trim().toLowerCase();
      if (!USERNAME_RE.test(username)) {
        sendJson(res, 400, {
          error: 'Username must be 2–32 characters (letters, numbers, hyphen, or underscore).',
        });
        return;
      }

      const pathname = `backups/${username}.json`;
      const existing = await fetchExistingBackup(pathname);
      if (!existing) {
        sendJson(res, 404, { error: `No cloud backup found for "${username}".` });
        return;
      }

      if (!safeEqualHex(existing.passcodeHash, passcodeHash)) {
        sendJson(res, 403, { error: 'Incorrect sync passcode for this username.' });
        return;
      }

      sendJson(res, 200, {
        username: existing.username,
        savedAt: existing.savedAt,
        data: existing.data,
      });
      return;
    }

    if (method === 'POST') {
      const raw = await readJsonBody(req);
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        sendJson(res, 400, { error: 'Invalid request body.' });
        return;
      }

      const body = raw as Record<string, unknown>;
      const username =
        typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
      if (!USERNAME_RE.test(username)) {
        sendJson(res, 400, {
          error: 'Username must be 2–32 characters (letters, numbers, hyphen, or underscore).',
        });
        return;
      }

      const data = body.data;
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        sendJson(res, 400, { error: 'Missing backup data object.' });
        return;
      }

      const pathname = `backups/${username}.json`;
      const existing = await fetchExistingBackup(pathname);
      if (existing && !safeEqualHex(existing.passcodeHash, passcodeHash)) {
        sendJson(res, 403, {
          error: 'This username already has a backup with a different passcode.',
        });
        return;
      }

      const savedAt = new Date().toISOString();
      const envelope: CloudBackupEnvelope = {
        version: 1,
        username,
        passcodeHash,
        savedAt,
        data: data as Record<string, unknown>,
      };

      await put(pathname, JSON.stringify(envelope), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: 60,
        contentType: 'application/json',
      });

      sendJson(res, 200, { ok: true, username, pathname, savedAt });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Cloud sync failed.';
    sendJson(res, 500, { error: message });
  }
}
