import { exportAllData, importAllData } from '../db/database';

const STORAGE_KEY = 'll-cloud-sync-v1';
const USERNAME_RE = /^[a-z0-9][a-z0-9_-]{1,31}$/;

export interface CloudSyncConfig {
  username: string;
  passcodeHash: string;
  lastSyncedAt: string | null;
}

export function normalizeSyncUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
}

export function isValidSyncUsername(username: string): boolean {
  return USERNAME_RE.test(username);
}

export async function hashSyncPasscode(passcode: string): Promise<string> {
  const bytes = new TextEncoder().encode(`ll-sync-v1:${passcode.trim()}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getSavedSyncConfig(): CloudSyncConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CloudSyncConfig>;
    if (typeof parsed.username !== 'string' || typeof parsed.passcodeHash !== 'string') {
      return null;
    }
    return {
      username: parsed.username,
      passcodeHash: parsed.passcodeHash,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return null;
  }
}

export function clearSavedSyncConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** Returns true only when hosted on a Vercel server with Blob storage configured. */
export async function isCloudSyncAvailable(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
  try {
    const res = await fetch('/api/sync?check=1', { cache: 'no-store' });
    if (!res.ok) return false;
    const ct = res.headers.get('content-type') ?? '';
    if (!ct.includes('application/json')) return false;
    const body = (await res.json()) as { available?: boolean };
    return body.available === true;
  } catch {
    return false;
  }
}

function saveSyncConfig(cfg: CloudSyncConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

export interface CloudSyncCounts {
  notebooks: number;
  notePages: number;
  roughWork: number;
  mathSessions: number;
  lessons: number;
  lessonPages: number;
  lessonAssets: number;
}

export interface CloudSyncSummary {
  action: 'save' | 'load';
  username: string;
  pathname: string;
  savedAt: string;
  sizeBytes: number;
  counts: CloudSyncCounts;
}

function summarizePayload(data: Record<string, unknown>): CloudSyncCounts {
  const arrLen = (v: unknown) => (Array.isArray(v) ? v.length : 0);
  const lessonDb = data.lessonDb as
    | { lessons?: unknown; pages?: unknown; assets?: unknown }
    | undefined;
  return {
    notebooks: arrLen(data.notebooks),
    notePages: arrLen(data.notePages),
    roughWork: arrLen(data.roughWork),
    mathSessions: arrLen(data.mathSessions),
    lessons: arrLen(lessonDb?.lessons),
    lessonPages: arrLen(lessonDb?.pages),
    lessonAssets: arrLen(lessonDb?.assets),
  };
}

/** Saves all local IndexedDB data to Vercel Blob as `backups/<username>.json`. */
export async function saveBackupToCloud(
  rawUsername: string,
  passcode: string,
): Promise<CloudSyncSummary> {
  const username = normalizeSyncUsername(rawUsername);
  if (!isValidSyncUsername(username)) {
    throw new Error('Username must be 2–32 letters or numbers (e.g. aarav or hari-3).');
  }
  if (passcode.trim().length < 4) {
    throw new Error('Sync passcode must be at least 4 characters.');
  }

  const passcodeHash = await hashSyncPasscode(passcode);
  const rawJson = await exportAllData();
  const data = JSON.parse(rawJson) as Record<string, unknown>;
  const counts = summarizePayload(data);
  const bodyStr = JSON.stringify({ username, data });
  const sizeBytes = new TextEncoder().encode(bodyStr).length;

  if (sizeBytes > 4 * 1024 * 1024) {
    throw new Error(
      'Combined backup exceeds the 4 MB cloud sync limit (due to lesson images). Use "Export my data" for full local JSON backup or export individual lessons as ZIP.',
    );
  }

  const res = await fetch('/api/sync', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sync-passcode': passcodeHash,
    },
    body: bodyStr,
  });

  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    savedAt?: string;
    username?: string;
    pathname?: string;
  };

  if (!res.ok || !payload.savedAt) {
    throw new Error(payload.error || 'Could not save backup to cloud.');
  }

  saveSyncConfig({ username, passcodeHash, lastSyncedAt: payload.savedAt });
  return {
    action: 'save',
    username,
    pathname: payload.pathname || `backups/${username}.json`,
    savedAt: payload.savedAt,
    sizeBytes,
    counts,
  };
}

/** Loads `backups/<username>.json` from Vercel Blob and imports it into IndexedDB. */
export async function loadBackupFromCloud(
  rawUsername: string,
  passcode: string,
): Promise<CloudSyncSummary> {
  const username = normalizeSyncUsername(rawUsername);
  if (!isValidSyncUsername(username)) {
    throw new Error('Username must be 2–32 letters or numbers.');
  }
  if (passcode.trim().length < 4) {
    throw new Error('Enter your 4+ character sync passcode.');
  }

  const passcodeHash = await hashSyncPasscode(passcode);
  return loadBackupWithHash(username, passcodeHash);
}

async function loadBackupWithHash(
  username: string,
  passcodeHash: string,
): Promise<CloudSyncSummary> {
  const res = await fetch(`/api/sync?username=${encodeURIComponent(username)}`, {
    method: 'GET',
    headers: { 'x-sync-passcode': passcodeHash },
    cache: 'no-store',
  });

  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    savedAt?: string;
    data?: Record<string, unknown>;
  };

  if (!res.ok || !payload.data || !payload.savedAt) {
    throw new Error(payload.error || 'Could not load backup from cloud.');
  }

  const counts = summarizePayload(payload.data);
  const serialized = JSON.stringify(payload.data);
  const sizeBytes = new TextEncoder().encode(serialized).length;
  await importAllData(serialized);
  saveSyncConfig({ username, passcodeHash, lastSyncedAt: payload.savedAt });
  window.dispatchEvent(new Event('ll-learner-updated'));
  return {
    action: 'load',
    username,
    pathname: `backups/${username}.json`,
    savedAt: payload.savedAt,
    sizeBytes,
    counts,
  };
}

/**
 * Quietly checks on app launch whether a newer cloud backup exists for the linked username
 * and auto-imports it into IndexedDB so another laptop stays seamlessly in sync.
 */
export async function autoSyncFromCloudIfNewer(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return false;
  const cfg = getSavedSyncConfig();
  if (!cfg) return false;

  try {
    const res = await fetch(`/api/sync?username=${encodeURIComponent(cfg.username)}`, {
      method: 'GET',
      headers: { 'x-sync-passcode': cfg.passcodeHash },
      cache: 'no-store',
    });
    if (!res.ok) return false;
    const payload = (await res.json()) as { savedAt?: string; data?: Record<string, unknown> };
    if (!payload.savedAt || !payload.data) return false;

    if (!cfg.lastSyncedAt || payload.savedAt > cfg.lastSyncedAt) {
      await importAllData(JSON.stringify(payload.data));
      saveSyncConfig({ ...cfg, lastSyncedAt: payload.savedAt });
      window.dispatchEvent(new Event('ll-learner-updated'));
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
