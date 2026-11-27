import { hashPin } from '../lib/pin';
import { newId } from '../lib/ids';
import type { AppSettings, LearnerProfile } from '../types';
import { getDb } from './database';

export async function ensureBootstrap(): Promise<void> {
  const db = await getDb();
  const learners = await db.getAll('learner');
  if (learners.length === 0) {
    const profile: LearnerProfile = {
      id: newId(),
      nickname: 'Friend',
      grade: 3,
      avatarKey: 'sun',
      createdAt: new Date().toISOString(),
    };
    await db.put('learner', profile);
  }

  const settingsRows = await db.getAll('settings');
  if (settingsRows.length === 0) {
    const pinHash = await hashPin('12345');
    const settings: AppSettings & { id: string } = {
      id: 'app',
      soundEnabled: false,
      reducedMotion:
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      aiSimilarEnabled: false,
      parentPinHash: pinHash,
      pinConfigured: false,
    };
    await db.put('settings', settings);
  } else if (!settingsRows[0].pinConfigured) {
    const pinHash = await hashPin('12345');
    if (settingsRows[0].parentPinHash !== pinHash) {
      await db.put('settings', { ...settingsRows[0], id: 'app', parentPinHash: pinHash });
    }
  }
}
