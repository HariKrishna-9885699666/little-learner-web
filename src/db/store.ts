import type {
  AppSettings,
  ImoGrade,
  ImoQuestion,
  LearnerProfile,
  MathSession,
  Notebook,
  NotePage,
  RecentItem,
  RoughWorkPage,
} from '../types';
import { IMO_GRADE_3_BANK } from '../subjects/maths/data/imoGrade3';
import { getDb } from './database';

export async function getLearner(): Promise<LearnerProfile | undefined> {
  const db = await getDb();
  const all = await db.getAll('learner');
  return all[0];
}

export async function saveLearner(profile: LearnerProfile): Promise<void> {
  const db = await getDb();
  await db.put('learner', profile);
}

export async function getSettings(): Promise<AppSettings> {
  const db = await getDb();
  const row = await db.get('settings', 'app');
  if (!row) throw new Error('Settings not initialized');
  return row;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDb();
  await db.put('settings', { ...settings, id: 'app' } as AppSettings & { id: string });
}

async function getActiveGrade(): Promise<ImoGrade> {
  const learner = await getLearner();
  return (learner?.grade ?? 3) as ImoGrade;
}

export async function listNotebooks(includeArchived = false): Promise<Notebook[]> {
  const [db, grade] = await Promise.all([getDb(), getActiveGrade()]);
  const all = await db.getAll('notebooks');
  return all
    .filter((n) => (n.grade ?? 3) === grade && (includeArchived || !n.archivedAt))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function saveNotebook(notebook: Notebook): Promise<void> {
  const [db, grade] = await Promise.all([getDb(), getActiveGrade()]);
  await db.put('notebooks', { ...notebook, grade: notebook.grade ?? grade });
}

export async function deleteNotebook(id: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['notebooks', 'notePages'], 'readwrite');
  await tx.objectStore('notebooks').delete(id);
  const pages = await tx.objectStore('notePages').index('notebookId').getAll(id);
  for (const p of pages) {
    await tx.objectStore('notePages').delete(p.id);
  }
  await tx.done;
}

export async function listAllNotePages(): Promise<NotePage[]> {
  const [db, grade] = await Promise.all([getDb(), getActiveGrade()]);
  const all = await db.getAll('notePages');
  return all.filter((p) => (p.grade ?? 3) === grade);
}

export async function listNotePages(notebookId: string): Promise<NotePage[]> {
  const db = await getDb();
  const all = await db
    .getAllFromIndex('notePages', 'notebookId', notebookId);
  return all
    .filter((p) => !p.archivedAt)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getNotePage(id: string): Promise<NotePage | undefined> {
  const db = await getDb();
  return db.get('notePages', id);
}

export async function saveNotePage(page: NotePage): Promise<void> {
  const [db, grade] = await Promise.all([getDb(), getActiveGrade()]);
  await db.put('notePages', { ...page, grade: page.grade ?? grade });
  const notebook = await db.get('notebooks', page.notebookId);
  if (notebook) {
    notebook.updatedAt = page.updatedAt;
    await db.put('notebooks', notebook);
  }
}

export async function listRoughWork(includeArchived = false): Promise<RoughWorkPage[]> {
  const [db, grade] = await Promise.all([getDb(), getActiveGrade()]);
  const all = await db.getAll('roughWork');
  return all
    .filter((p) => (p.grade ?? 3) === grade && (includeArchived || !p.archivedAt))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getRoughWork(id: string): Promise<RoughWorkPage | undefined> {
  const db = await getDb();
  return db.get('roughWork', id);
}

export async function saveRoughWork(page: RoughWorkPage): Promise<void> {
  const [db, grade] = await Promise.all([getDb(), getActiveGrade()]);
  await db.put('roughWork', { ...page, grade: page.grade ?? grade });
}

export async function deleteRoughWork(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('roughWork', id);
}

export async function saveMathSession(session: MathSession): Promise<void> {
  const db = await getDb();
  await db.put('mathSessions', session);
}

export async function listMathSessions(): Promise<MathSession[]> {
  const [db, grade] = await Promise.all([getDb(), getActiveGrade()]);
  return (await db.getAll('mathSessions'))
    .filter((s) => (s.grade ?? 3) === grade)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

/**
 * Collects all questions whose MOST RECENT attempt in completed exams was wrong or skipped.
 * Once a child answers a question correctly (including in Mistake Review), it clears automatically.
 */
export async function getUnresolvedMistakes(grade: ImoGrade): Promise<ImoQuestion[]> {
  if (grade !== 3) return [];
  const db = await getDb();
  const sessions = (await db.getAll('mathSessions'))
    .filter((s) => s.completedAt && (s.grade ?? 3) === grade)
    .sort((a, b) => (a.completedAt ?? a.startedAt).localeCompare(b.completedAt ?? b.startedAt));

  const latestWrong = new Map<string, boolean>();
  for (const session of sessions) {
    for (const rec of session.records ?? []) {
      const isCorrect = rec.selectedIndex === rec.correctIndex;
      if (isCorrect) {
        latestWrong.delete(rec.questionId);
      } else {
        latestWrong.set(rec.questionId, true);
      }
    }
  }

  const bankById = new Map(IMO_GRADE_3_BANK.map((q) => [q.id, q]));
  const result: ImoQuestion[] = [];
  for (const qId of latestWrong.keys()) {
    const q = bankById.get(qId);
    if (q) result.push(q);
  }
  return result;
}

export async function setLastOpened(type: string, id: string): Promise<void> {
  const db = await getDb();
  await db.put('meta', { key: 'lastOpened', lastOpened: { type, id } });
}

export async function getLastOpened(): Promise<{ type: string; id: string } | undefined> {
  const [db, grade] = await Promise.all([getDb(), getActiveGrade()]);
  const row = await db.get('meta', 'lastOpened');
  const last = row?.lastOpened;
  if (!last) return undefined;
  if (last.type === 'note') {
    const page = await db.get('notePages', last.id);
    if (!page || page.archivedAt || (page.grade ?? 3) !== grade) return undefined;
  } else if (last.type === 'rough') {
    const page = await db.get('roughWork', last.id);
    if (!page || page.archivedAt || (page.grade ?? 3) !== grade) return undefined;
  }
  return last;
}

export async function getRecentItems(limit = 8): Promise<RecentItem[]> {
  const [db, grade] = await Promise.all([getDb(), getActiveGrade()]);
  const notes = await db.getAll('notePages');
  const rough = await db.getAll('roughWork');
  const math = await db.getAll('mathSessions');

  const items: RecentItem[] = [
    ...notes
      .filter((p) => (p.grade ?? 3) === grade && !p.archivedAt)
      .map((p) => ({
        id: p.id,
        type: 'note' as const,
        title: p.title,
        updatedAt: p.updatedAt,
        path: `/notes/page/${p.id}`,
      })),
    ...rough
      .filter((p) => (p.grade ?? 3) === grade && !p.archivedAt)
      .map((p) => ({
        id: p.id,
        type: 'rough' as const,
        title: p.title,
        updatedAt: p.updatedAt,
        path: `/rough/${p.id}`,
      })),
    ...math
      .filter((s) => (s.grade ?? 3) === grade && s.completedAt)
      .map((s) => ({
        id: s.id,
        type: 'math' as const,
        title: `IMO Grade ${s.grade ?? 3}: ${sectionLabel(s.section)}`,
        updatedAt: s.completedAt!,
        path: `/math/summary/${s.id}`,
      })),
  ];

  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, limit);
}

function sectionLabel(section?: string): string {
  const labels: Record<string, string> = {
    logicalReasoning: 'Logical Reasoning',
    mathematicalReasoning: 'Mathematical Reasoning',
    everydayMathematics: 'Everyday Mathematics',
    achievers: 'Achievers Section',
    fullMock: 'Full Mock Paper',
    mistakeReview: 'Mistake Review',
  };
  return (section && labels[section]) ?? 'IMO Exam';
}