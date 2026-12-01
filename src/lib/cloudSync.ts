import { exportCoreDataOnly, importAllData } from '../db/database';
import {
  exportLessonsStructured,
  importLessonsStructured,
  slugify,
  type LessonAssetRecord,
  type LessonPageRecord,
  type LessonRecord,
  type SubjectRecord,
} from '../db/lessonDb';

const STORAGE_KEY = 'll-cloud-sync-v1';
const USERNAME_RE = /^[a-z0-9][a-z0-9_-]{1,31}$/;

export interface CloudSyncConfig {
  username: string;
  passcodeHash: string;
  lastSyncedAt: string | null;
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

export interface CloudSyncFileEntry {
  pathname: string;
  sizeBytes: number;
  status: 'uploaded' | 'skipped' | 'loaded';
}

export interface CloudSyncSummary {
  action: 'save' | 'load';
  username: string;
  pathname: string;
  savedAt: string;
  sizeBytes: number;
  uploadedBytes: number;
  skippedFiles: number;
  files: CloudSyncFileEntry[];
  counts: CloudSyncCounts;
}

interface CloudAssetRef {
  id: string;
  lessonId: number;
  pageNumber: number;
  mimeType: string;
  width: number;
  height: number;
  path: string;
  sizeBytes: number;
}

interface CloudLessonManifestEntry {
  subjectSlug: string;
  lessonSlug: string;
  lessonPath: string;
  lesson: LessonRecord;
  assets: CloudAssetRef[];
}

interface CloudLessonManifestV2 {
  version: 2;
  subjects: SubjectRecord[];
  lessons: CloudLessonManifestEntry[];
}

interface CloudLessonFilePayload {
  lesson: LessonRecord;
  pages: LessonPageRecord[];
  assets: CloudAssetRef[];
}

function extForMime(mimeType: string): string {
  if (mimeType === 'image/webp') return 'webp';
  if (mimeType === 'image/png') return 'png';
  return 'jpg';
}

async function runPool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>): Promise<void> {
  let idx = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const current = idx++;
      await fn(items[current]);
    }
  });
  await Promise.all(workers);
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

async function uploadSubFile(params: {
  username: string;
  passcodeHash: string;
  pathname: string;
  body: Blob | string;
  contentType: string;
}): Promise<number> {
  const qs = `username=${encodeURIComponent(params.username)}&file=${encodeURIComponent(params.pathname)}`;
  const res = await fetch(`/api/sync?${qs}`, {
    method: 'POST',
    headers: {
      'Content-Type': params.contentType,
      'x-sync-passcode': params.passcodeHash,
    },
    body: params.body,
  });

  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    sizeBytes?: number;
  };
  if (!res.ok) {
    throw new Error(payload.error || `Failed to upload ${params.pathname}`);
  }
  return payload.sizeBytes ?? (typeof params.body === 'string' ? new TextEncoder().encode(params.body).length : params.body.size);
}

async function downloadSubFile(params: {
  username: string;
  passcodeHash: string;
  pathname: string;
}): Promise<Response> {
  const qs = `username=${encodeURIComponent(params.username)}&file=${encodeURIComponent(params.pathname)}`;
  const res = await fetch(`/api/sync?${qs}`, {
    method: 'GET',
    headers: { 'x-sync-passcode': params.passcodeHash },
    cache: 'no-store',
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || `Failed to download ${params.pathname}`);
  }
  return res;
}

/**
 * Saves core IndexedDB data to `backups/<username>.json` and separates each digitized lesson
 * and its diagram images into `backups/<username>/lessons/<subject>/<lesson>/...` so backups
 * scale to hundreds of lessons without hitting Vercel's 4.5 MB single-request limit.
 */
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
  const [coreData, structured] = await Promise.all([
    exportCoreDataOnly(),
    exportLessonsStructured(),
  ]);

  const lessonManifestEntries: CloudLessonManifestEntry[] = [];
  const lessonUploads: Array<{ pathname: string; json: string }> = [];
  const assetUploads: Array<{ pathname: string; blob: Blob; mimeType: string; sizeBytes: number }> =
    [];

  let totalLessonPages = 0;

  for (const item of structured.lessons) {
    const sSlug = slugify(item.subjectSlug);
    const lSlug = slugify(item.lesson.slug || item.lesson.title);
    const lessonBase = `backups/${username}/lessons/${sSlug}/${lSlug}`;
    const lessonPath = `${lessonBase}/lesson.json`;

    const assetRefs: CloudAssetRef[] = item.assets.map((a) => {
      const ext = extForMime(a.mimeType);
      const path = `${lessonBase}/assets/${a.id}.${ext}`;
      assetUploads.push({
        pathname: path,
        blob: a.blob,
        mimeType: a.mimeType || 'image/jpeg',
        sizeBytes: a.blob.size,
      });
      return {
        id: a.id,
        lessonId: a.lessonId,
        pageNumber: a.pageNumber,
        mimeType: a.mimeType,
        width: a.width,
        height: a.height,
        path,
        sizeBytes: a.blob.size,
      };
    });

    totalLessonPages += item.pages.length;

    const lessonPayload: CloudLessonFilePayload = {
      lesson: item.lesson,
      pages: item.pages,
      assets: assetRefs,
    };
    lessonUploads.push({
      pathname: lessonPath,
      json: JSON.stringify(lessonPayload),
    });

    lessonManifestEntries.push({
      subjectSlug: sSlug,
      lessonSlug: lSlug,
      lessonPath,
      lesson: item.lesson,
      assets: assetRefs,
    });
  }

  const lessonManifest: CloudLessonManifestV2 = {
    version: 2,
    subjects: structured.subjects,
    lessons: lessonManifestEntries,
  };

  const manifestData = { ...coreData, lessonManifest };
  const manifestBody = JSON.stringify({ username, data: manifestData });
  const manifestBytes = new TextEncoder().encode(manifestBody).length;

  if (manifestBytes > 4 * 1024 * 1024) {
    throw new Error(
      'Core notes & rough-work data exceeds 4 MB. Use "Export my data" for a full local JSON backup.',
    );
  }

  // 1. Upload lightweight main manifest first and get list of already-uploaded lesson/asset files
  const manifestRes = await fetch('/api/sync', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-sync-passcode': passcodeHash,
    },
    body: manifestBody,
  });

  const manifestPayload = (await manifestRes.json().catch(() => ({}))) as {
    error?: string;
    savedAt?: string;
    pathname?: string;
    sizeBytes?: number;
    existingFiles?: string[];
  };

  if (!manifestRes.ok || !manifestPayload.savedAt) {
    throw new Error(manifestPayload.error || 'Could not save backup to cloud.');
  }

  const existingSet = new Set(manifestPayload.existingFiles ?? []);
  const files: CloudSyncFileEntry[] = [
    {
      pathname: manifestPayload.pathname || `backups/${username}.json`,
      sizeBytes: manifestPayload.sizeBytes ?? manifestBytes,
      status: 'uploaded',
    },
  ];
  let totalSizeBytes = files[0].sizeBytes;
  let uploadedBytes = files[0].sizeBytes;
  let skippedFiles = 0;

  // 2. Upload per-lesson JSON files (always updated so text/page changes sync)
  await runPool(lessonUploads, 4, async (item) => {
    const sizeBytes = await uploadSubFile({
      username,
      passcodeHash,
      pathname: item.pathname,
      body: item.json,
      contentType: 'application/json',
    });
    files.push({ pathname: item.pathname, sizeBytes, status: 'uploaded' });
    totalSizeBytes += sizeBytes;
    uploadedBytes += sizeBytes;
  });

  // 3. Incrementally upload diagram images (skipping immutable asset UUIDs already in cloud)
  await runPool(assetUploads, 4, async (item) => {
    if (existingSet.has(item.pathname)) {
      files.push({ pathname: item.pathname, sizeBytes: item.sizeBytes, status: 'skipped' });
      totalSizeBytes += item.sizeBytes;
      skippedFiles += 1;
      return;
    }
    const sizeBytes = await uploadSubFile({
      username,
      passcodeHash,
      pathname: item.pathname,
      body: item.blob,
      contentType: item.mimeType,
    });
    files.push({ pathname: item.pathname, sizeBytes, status: 'uploaded' });
    totalSizeBytes += sizeBytes;
    uploadedBytes += sizeBytes;
  });

  saveSyncConfig({ username, passcodeHash, lastSyncedAt: manifestPayload.savedAt });

  const arrLen = (v: unknown) => (Array.isArray(v) ? v.length : 0);
  return {
    action: 'save',
    username,
    pathname: files[0].pathname,
    savedAt: manifestPayload.savedAt,
    sizeBytes: totalSizeBytes,
    uploadedBytes,
    skippedFiles,
    files,
    counts: {
      notebooks: arrLen(coreData.notebooks),
      notePages: arrLen(coreData.notePages),
      roughWork: arrLen(coreData.roughWork),
      mathSessions: arrLen(coreData.mathSessions),
      lessons: structured.lessons.length,
      lessonPages: totalLessonPages,
      lessonAssets: assetUploads.length,
    },
  };
}

/** Loads `backups/<username>.json` plus all subject/lesson files and assets from Vercel Blob. */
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

async function restoreCloudDataPayload(params: {
  username: string;
  passcodeHash: string;
  savedAt: string;
  data: Record<string, unknown>;
}): Promise<CloudSyncSummary> {
  const { username, passcodeHash, savedAt, data } = params;
  const manifestSerialized = JSON.stringify(data);
  const manifestSize = new TextEncoder().encode(manifestSerialized).length;

  // Restore core IndexedDB stores (and legacy inline `lessonDb` if present)
  await importAllData(manifestSerialized);

  const files: CloudSyncFileEntry[] = [
    { pathname: `backups/${username}.json`, sizeBytes: manifestSize, status: 'loaded' },
  ];
  let totalSizeBytes = manifestSize;
  let lessonCount = 0;
  let lessonPageCount = 0;
  let lessonAssetCount = 0;

  const manifestV2 = data.lessonManifest as CloudLessonManifestV2 | undefined;
  if (manifestV2 && manifestV2.version === 2 && Array.isArray(manifestV2.lessons)) {
    const loadedLessons: Array<{
      lesson: LessonRecord;
      pages: LessonPageRecord[];
      assets: LessonAssetRecord[];
    }> = [];

    await runPool(manifestV2.lessons, 3, async (entry) => {
      const lessonRes = await downloadSubFile({
        username,
        passcodeHash,
        pathname: entry.lessonPath,
      });
      const lessonText = await lessonRes.text();
      const lessonBytes = new TextEncoder().encode(lessonText).length;
      files.push({ pathname: entry.lessonPath, sizeBytes: lessonBytes, status: 'loaded' });
      totalSizeBytes += lessonBytes;

      const parsedLesson = JSON.parse(lessonText) as CloudLessonFilePayload;
      const assetRefs = Array.isArray(parsedLesson.assets) ? parsedLesson.assets : entry.assets ?? [];
      const downloadedAssets: LessonAssetRecord[] = [];

      await runPool(assetRefs, 4, async (ref) => {
        const imgRes = await downloadSubFile({
          username,
          passcodeHash,
          pathname: ref.path,
        });
        const blob = await imgRes.blob();
        files.push({ pathname: ref.path, sizeBytes: blob.size, status: 'loaded' });
        totalSizeBytes += blob.size;
        downloadedAssets.push({
          id: ref.id,
          lessonId: ref.lessonId,
          pageNumber: ref.pageNumber,
          mimeType: ref.mimeType || blob.type || 'image/jpeg',
          width: ref.width,
          height: ref.height,
          blob,
        });
      });

      const pages = Array.isArray(parsedLesson.pages) ? parsedLesson.pages : [];
      lessonCount += 1;
      lessonPageCount += pages.length;
      lessonAssetCount += downloadedAssets.length;

      loadedLessons.push({
        lesson: parsedLesson.lesson ?? entry.lesson,
        pages,
        assets: downloadedAssets,
      });
    });

    await importLessonsStructured({
      subjects: Array.isArray(manifestV2.subjects) ? manifestV2.subjects : [],
      lessons: loadedLessons,
    });
  } else {
    const legacy = data.lessonDb as
      | { lessons?: unknown; pages?: unknown; assets?: unknown }
      | undefined;
    lessonCount = Array.isArray(legacy?.lessons) ? legacy.lessons.length : 0;
    lessonPageCount = Array.isArray(legacy?.pages) ? legacy.pages.length : 0;
    lessonAssetCount = Array.isArray(legacy?.assets) ? legacy.assets.length : 0;
  }

  saveSyncConfig({ username, passcodeHash, lastSyncedAt: savedAt });
  window.dispatchEvent(new Event('ll-learner-updated'));

  const arrLen = (v: unknown) => (Array.isArray(v) ? v.length : 0);
  return {
    action: 'load',
    username,
    pathname: `backups/${username}.json`,
    savedAt,
    sizeBytes: totalSizeBytes,
    uploadedBytes: totalSizeBytes,
    skippedFiles: 0,
    files,
    counts: {
      notebooks: arrLen(data.notebooks),
      notePages: arrLen(data.notePages),
      roughWork: arrLen(data.roughWork),
      mathSessions: arrLen(data.mathSessions),
      lessons: lessonCount,
      lessonPages: lessonPageCount,
      lessonAssets: lessonAssetCount,
    },
  };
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

  return restoreCloudDataPayload({
    username,
    passcodeHash,
    savedAt: payload.savedAt,
    data: payload.data,
  });
}

/**
 * Quietly checks on app launch whether a newer cloud backup exists for the linked username
 * and auto-imports it into IndexedDB + Dexie so another laptop stays seamlessly in sync.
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
      await restoreCloudDataPayload({
        username: cfg.username,
        passcodeHash: cfg.passcodeHash,
        savedAt: payload.savedAt,
        data: payload.data,
      });
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
