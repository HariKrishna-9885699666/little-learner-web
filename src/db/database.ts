import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AppSettings,
  LearnerProfile,
  MathSession,
  Notebook,
  NotePage,
  RoughWorkPage,
} from '../types';
import {
  clearLessonDbData,
  exportLessonDbData,
  importLessonDbData,
  type LessonDbExportPayload,
} from './lessonDb';

const DB_NAME = 'little-learner';
const DB_VERSION = 1;

interface LittleLearnerDB extends DBSchema {
  learner: { key: string; value: LearnerProfile };
  notebooks: { key: string; value: Notebook };
  notePages: { key: string; value: NotePage; indexes: { notebookId: string } };
  roughWork: { key: string; value: RoughWorkPage };
  mathSessions: { key: string; value: MathSession };
  settings: { key: string; value: AppSettings };
  meta: {
    key: string;
    value: { key: string; lastOpened?: { type: string; id: string } };
  };
}

let dbPromise: Promise<IDBPDatabase<LittleLearnerDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<LittleLearnerDB>> {
  if (!dbPromise) {
    dbPromise = openDB<LittleLearnerDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        db.createObjectStore('learner', { keyPath: 'id' });
        db.createObjectStore('notebooks', { keyPath: 'id' });
        const pages = db.createObjectStore('notePages', { keyPath: 'id' });
        pages.createIndex('notebookId', 'notebookId');
        db.createObjectStore('roughWork', { keyPath: 'id' });
        db.createObjectStore('mathSessions', { keyPath: 'id' });
        db.createObjectStore('settings', { keyPath: 'id' });
        db.createObjectStore('meta', { keyPath: 'key' });
      },
    });
  }
  return dbPromise;
}

export async function exportCoreDataOnly(): Promise<Record<string, unknown>> {
  const db = await getDb();
  const [learner, notebooks, notePages, roughWork, mathSessions, settings] = await Promise.all([
    db.getAll('learner'),
    db.getAll('notebooks'),
    db.getAll('notePages'),
    db.getAll('roughWork'),
    db.getAll('mathSessions'),
    db.getAll('settings'),
  ]);
  return {
    learner,
    notebooks,
    notePages,
    roughWork,
    mathSessions,
    settings,
    exportedAt: new Date().toISOString(),
    schemaVersion: DB_VERSION,
  };
}

export async function exportAllData(): Promise<string> {
  const [core, lessonDbData] = await Promise.all([exportCoreDataOnly(), exportLessonDbData()]);
  return JSON.stringify({ ...core, lessonDb: lessonDbData }, null, 2);
}

export async function importAllData(rawJson: string): Promise<void> {
  const parsed: unknown = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup file format.');
  }
  const data = parsed as Record<string, unknown>;
  const stores = [
    'learner',
    'notebooks',
    'notePages',
    'roughWork',
    'mathSessions',
    'settings',
  ] as const;

  const hasKnownArray = stores.some((s) => Array.isArray(data[s]));
  const hasLessonDb = Boolean(data.lessonDb && typeof data.lessonDb === 'object');
  if (!hasKnownArray && !hasLessonDb) {
    throw new Error('This file does not look like a Little Learner backup.');
  }

  const db = await getDb();
  const tx = db.transaction(stores, 'readwrite');
  for (const store of stores) {
    const rows = data[store];
    if (!Array.isArray(rows)) continue;
    const os = tx.objectStore(store);
    await os.clear();
    for (const row of rows) {
      if (row && typeof row === 'object') {
        await os.put(row as never);
      }
    }
  }
  await tx.done;

  if (hasLessonDb) {
    await importLessonDbData(data.lessonDb as Partial<LessonDbExportPayload>);
  }
}

export async function deleteAllLocalData(): Promise<void> {
  const db = await getDb();
  const stores = [
    'learner',
    'notebooks',
    'notePages',
    'roughWork',
    'mathSessions',
    'settings',
    'meta',
  ] as const;
  const tx = db.transaction(stores, 'readwrite');
  await Promise.all([...stores.map((s) => tx.objectStore(s).clear()), tx.done]);
  await clearLessonDbData();
}