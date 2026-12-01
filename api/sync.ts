import { timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { list, put } from '@vercel/blob';

const USERNAME_RE = /^[a-z0-9][a-z0-9_-]{1,31}$/;
const SHA256_HEX_RE = /^[a-f0-9]{64}$/;
const MAX_BODY_BYTES = 4 * 1024 * 1024; // 4 MB safety ceiling per single request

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

function isAllowedLessonSubpath(username: string, filepath: string): boolean {
  const prefix = `backups/${username}/lessons/`;
  if (!filepath.startsWith(prefix)) return false;
  const rel = filepath.slice(prefix.length);
  return /^[a-z0-9][a-z0-9_-]{0,63}\/[a-z0-9][a-z0-9_-]{0,63}\/(lesson\.json|assets\/[a-zA-Z0-9_-]{1,80}\.(webp|jpg|jpeg|png))$/.test(
    rel,
  );
}

function readRawBody(req: IncomingMessage): Promise<Buffer> {
  const maybeParsed = (req as IncomingMessage & { body?: unknown }).body;
  if (Buffer.isBuffer(maybeParsed)) {
    return Promise.resolve(maybeParsed);
  }
  if (typeof maybeParsed === 'string') {
    return Promise.resolve(Buffer.from(maybeParsed, 'utf8'));
  }
  if (maybeParsed !== undefined && typeof maybeParsed === 'object') {
    return Promise.resolve(Buffer.from(JSON.stringify(maybeParsed), 'utf8'));
  }

  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Single file payload exceeds 4 MB limit.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const maybeParsed = (req as IncomingMessage & { body?: unknown }).body;
  if (maybeParsed !== undefined && !Buffer.isBuffer(maybeParsed)) {
    if (typeof maybeParsed === 'string') {
      return JSON.parse(maybeParsed);
    }
    return maybeParsed;
  }
  const buf = await readRawBody(req);
  try {
    return JSON.parse(buf.toString('utf8'));
  } catch {
    throw new Error('Invalid JSON payload.');
  }
}

async function findExactBlob(pathname: string) {
  const { blobs } = await list({ prefix: pathname, limit: 10 });
  return blobs.find((b) => b.pathname === pathname) ?? null;
}

async function fetchBlobFresh(url: string, uploadedAt?: Date | string): Promise<Response> {
  const blobUrl = new URL(url);
  const version = uploadedAt
    ? new Date(uploadedAt).getTime().toString()
    : Date.now().toString();
  blobUrl.searchParams.set('v', version);
  return fetch(blobUrl.toString(), { cache: 'no-store' });
}

async function fetchExistingBackup(pathname: string): Promise<CloudBackupEnvelope | null> {
  const exact = await findExactBlob(pathname);
  if (!exact) return null;

  const res = await fetchBlobFresh(exact.url, exact.uploadedAt);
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

async function listUserLessonFiles(username: string): Promise<string[]> {
  const prefix = `backups/${username}/lessons/`;
  const paths: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, limit: 1000, cursor });
    for (const b of page.blobs) {
      paths.push(b.pathname);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return paths;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = req.method ?? 'GET';
  const url = new URL(req.url ?? '/', 'https://localhost');

  // Lightweight capability probe used by Parent Settings to show Cloud Sync only on Vercel + Blob
  if (method === 'GET' && url.searchParams.get('check') === '1') {
    sendJson(res, 200, { available: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
    return;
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
      const username = (url.searchParams.get('username') ?? '').trim().toLowerCase();
      if (!USERNAME_RE.test(username)) {
        sendJson(res, 400, {
          error: 'Username must be 2–32 characters (letters, numbers, hyphen, or underscore).',
        });
        return;
      }

      const manifestPath = `backups/${username}.json`;
      const existing = await fetchExistingBackup(manifestPath);
      if (!existing) {
        sendJson(res, 404, { error: `No cloud backup found for "${username}".` });
        return;
      }

      if (!safeEqualHex(existing.passcodeHash, passcodeHash)) {
        sendJson(res, 403, { error: 'Incorrect sync passcode for this username.' });
        return;
      }

      const requestedFile = url.searchParams.get('file')?.trim();
      if (requestedFile) {
        if (!isAllowedLessonSubpath(username, requestedFile)) {
          sendJson(res, 400, { error: 'Invalid lesson file path.' });
          return;
        }
        const blob = await findExactBlob(requestedFile);
        if (!blob) {
          sendJson(res, 404, { error: `File not found: ${requestedFile}` });
          return;
        }
        const upstream = await fetchBlobFresh(blob.url, blob.uploadedAt);
        if (!upstream.ok) {
          sendJson(res, 502, { error: `Could not fetch ${requestedFile}` });
          return;
        }
        const buf = Buffer.from(await upstream.arrayBuffer());
        const contentType =
          upstream.headers.get('content-type') ||
          (requestedFile.endsWith('.json')
            ? 'application/json; charset=utf-8'
            : requestedFile.endsWith('.webp')
              ? 'image/webp'
              : 'image/jpeg');
        res.statusCode = 200;
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'no-store');
        res.end(buf);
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
      const subFile = url.searchParams.get('file')?.trim();
      if (subFile) {
        const username = (url.searchParams.get('username') ?? '').trim().toLowerCase();
        if (!USERNAME_RE.test(username)) {
          sendJson(res, 400, { error: 'Invalid username.' });
          return;
        }
        if (!isAllowedLessonSubpath(username, subFile)) {
          sendJson(res, 400, { error: 'Invalid lesson file path.' });
          return;
        }

        const manifestPath = `backups/${username}.json`;
        const existing = await fetchExistingBackup(manifestPath);
        if (existing && !safeEqualHex(existing.passcodeHash, passcodeHash)) {
          sendJson(res, 403, {
            error: 'This username already has a backup with a different passcode.',
          });
          return;
        }

        const rawBuf = await readRawBody(req);
        const contentTypeHeader = req.headers['content-type'];
        const contentType =
          typeof contentTypeHeader === 'string' && contentTypeHeader.trim()
            ? contentTypeHeader.split(';')[0].trim()
            : subFile.endsWith('.json')
              ? 'application/json'
              : subFile.endsWith('.webp')
                ? 'image/webp'
                : 'image/jpeg';

        await put(subFile, rawBuf, {
          access: 'public',
          addRandomSuffix: false,
          allowOverwrite: true,
          cacheControlMaxAge: 60,
          contentType,
        });

        sendJson(res, 200, { ok: true, pathname: subFile, sizeBytes: rawBuf.length });
        return;
      }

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

      const serialized = JSON.stringify(envelope);
      await put(pathname, serialized, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: 60,
        contentType: 'application/json',
      });

      const existingFiles = await listUserLessonFiles(username);
      sendJson(res, 200, {
        ok: true,
        username,
        pathname,
        savedAt,
        sizeBytes: Buffer.byteLength(serialized, 'utf8'),
        existingFiles,
      });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed.' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Cloud sync failed.';
    sendJson(res, 500, { error: message });
  }
}
