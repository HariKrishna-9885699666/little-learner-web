import Dexie, { type EntityTable } from 'dexie';

export type LessonLanguage = 'en' | 'hi' | 'te' | 'mixed';

export type BlockType =
  | 'heading'
  | 'text'
  | 'math'
  | 'table'
  | 'diagram'
  | 'exercise';

export interface SubjectRecord {
  id?: number;
  name: string;
  slug: string;
  icon?: string;
  createdAt: number;
}

export interface LessonRecord {
  id?: number;
  subjectId: number;
  title: string;
  slug: string;
  language: LessonLanguage;
  pageCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface ContentBlock {
  id: string;
  type: BlockType;
  content: string;
  box2d?: [number, number, number, number]; // [ymin, xmin, ymax, xmax] (0-1000)
  assetId?: string;
}

export interface LessonPageRecord {
  id?: number;
  lessonId: number;
  pageNumber: number;
  blocks: ContentBlock[];
}

export interface LessonAssetRecord {
  id: string;
  lessonId: number;
  pageNumber: number;
  mimeType: string;
  width: number;
  height: number;
  blob: Blob;
}

class LessonDatabase extends Dexie {
  subjects!: EntityTable<SubjectRecord, 'id'>;
  lessons!: EntityTable<LessonRecord, 'id'>;
  pages!: EntityTable<LessonPageRecord, 'id'>;
  assets!: EntityTable<LessonAssetRecord, 'id'>;

  constructor() {
    super('little-learner-lessons');
    this.version(1).stores({
      subjects: '++id, &slug, name',
      lessons: '++id, subjectId, &[subjectId+slug], updatedAt',
      pages: '++id, lessonId, &[lessonId+pageNumber]',
      assets: 'id, lessonId, [lessonId+pageNumber]',
    });
  }
}

export const lessonDb = new LessonDatabase();

export const DEFAULT_SUBJECTS: Array<{ name: string; slug: string; icon: string }> = [
  { name: 'Mathematics', slug: 'maths', icon: 'calculator' },
  { name: 'Inquiry', slug: 'inquiry', icon: 'compass' },
  { name: 'English', slug: 'english', icon: 'book' },
  { name: 'Hindi', slug: 'hindi', icon: 'languages' },
  { name: 'Telugu', slug: 'telugu', icon: 'languages' },
];

export function slugify(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${Date.now().toString(36)}`;
}

let seedPromise: Promise<void> | null = null;

export function ensureDefaultSubjects(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const now = Date.now();
      for (const item of DEFAULT_SUBJECTS) {
        const existing = await lessonDb.subjects.where('slug').equals(item.slug).first();
        if (!existing) {
          await lessonDb.subjects.add({
            name: item.name,
            slug: item.slug,
            icon: item.icon,
            createdAt: now,
          });
        }
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

export async function listAllSubjects(): Promise<SubjectRecord[]> {
  await ensureDefaultSubjects();
  return lessonDb.subjects.orderBy('id').toArray();
}

export async function getSubjectBySlug(slug: string): Promise<SubjectRecord | undefined> {
  await ensureDefaultSubjects();
  return lessonDb.subjects.where('slug').equals(slug).first();
}

export async function createCustomSubject(name: string, icon = 'book'): Promise<SubjectRecord> {
  await ensureDefaultSubjects();
  const trimmed = name.trim();
  if (!trimmed) throw new Error('Subject name is required.');
  const baseSlug = slugify(trimmed);
  let slug = baseSlug;
  let suffix = 2;
  while (await lessonDb.subjects.where('slug').equals(slug).first()) {
    slug = `${baseSlug}-${suffix++}`;
  }
  const record: SubjectRecord = {
    name: trimmed,
    slug,
    icon,
    createdAt: Date.now(),
  };
  const id = await lessonDb.subjects.add(record);
  return { ...record, id };
}

export async function listLessonsBySubjectId(subjectId: number): Promise<LessonRecord[]> {
  const rows = await lessonDb.lessons.where('subjectId').equals(subjectId).toArray();
  return rows.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function listLessonsBySubjectSlug(slug: string): Promise<{
  subject: SubjectRecord | undefined;
  lessons: LessonRecord[];
}> {
  const subject = await getSubjectBySlug(slug);
  if (!subject?.id) return { subject, lessons: [] };
  const lessons = await listLessonsBySubjectId(subject.id);
  return { subject, lessons };
}

export async function getLessonBySlug(
  subjectId: number,
  lessonSlug: string,
): Promise<LessonRecord | undefined> {
  return lessonDb.lessons.where('[subjectId+slug]').equals([subjectId, lessonSlug]).first();
}

export async function findUniqueLessonSlug(subjectId: number, rawTitleOrSlug: string): Promise<string> {
  const base = slugify(rawTitleOrSlug);
  let candidate = base;
  let n = 2;
  while (await getLessonBySlug(subjectId, candidate)) {
    candidate = `${base}-${n++}`;
  }
  return candidate;
}

export interface SaveLessonInput {
  subjectId: number;
  title: string;
  slug?: string;
  language: LessonLanguage;
  pages: Array<{
    pageNumber: number;
    blocks: ContentBlock[];
  }>;
  assets: Array<Omit<LessonAssetRecord, 'lessonId'>>;
}

export async function saveLessonWithPagesAndAssets(
  input: SaveLessonInput,
): Promise<LessonRecord> {
  const now = Date.now();
  const uniqueSlug = await findUniqueLessonSlug(input.subjectId, input.slug || input.title);

  try {
    return await lessonDb.transaction(
      'rw',
      [lessonDb.lessons, lessonDb.pages, lessonDb.assets],
      async () => {
        const lesson: LessonRecord = {
          subjectId: input.subjectId,
          title: input.title.trim(),
          slug: uniqueSlug,
          language: input.language,
          pageCount: input.pages.length,
          createdAt: now,
          updatedAt: now,
        };
        const addedId = await lessonDb.lessons.add(lesson);
        if (typeof addedId !== 'number') {
          throw new Error('Failed to create lesson record.');
        }
        const lessonId = addedId;

        const pageRows: LessonPageRecord[] = input.pages.map((p) => ({
          lessonId,
          pageNumber: p.pageNumber,
          blocks: p.blocks,
        }));
        if (pageRows.length > 0) {
          await lessonDb.pages.bulkAdd(pageRows);
        }

        const assetRows: LessonAssetRecord[] = input.assets.map((a) => ({
          ...a,
          lessonId,
        }));
        if (assetRows.length > 0) {
          await lessonDb.assets.bulkAdd(assetRows);
        }

        return { ...lesson, id: lessonId };
      },
    );
  } catch (err) {
    if (err instanceof Error && (err.name === 'QuotaExceededError' || /quota/i.test(err.message))) {
      throw new Error(
        'Device storage is full (QuotaExceededError). Export and delete older lessons to free up space, then try again.',
      );
    }
    throw err;
  }
}

export async function getLessonPage(
  lessonId: number,
  pageNumber: number,
): Promise<LessonPageRecord | undefined> {
  return lessonDb.pages.where('[lessonId+pageNumber]').equals([lessonId, pageNumber]).first();
}

export async function getAllLessonPages(lessonId: number): Promise<LessonPageRecord[]> {
  const rows = await lessonDb.pages.where('lessonId').equals(lessonId).toArray();
  return rows.sort((a, b) => a.pageNumber - b.pageNumber);
}

export async function getPageAssets(
  lessonId: number,
  pageNumber: number,
): Promise<LessonAssetRecord[]> {
  return lessonDb.assets.where('[lessonId+pageNumber]').equals([lessonId, pageNumber]).toArray();
}

export async function getAllLessonAssets(lessonId: number): Promise<LessonAssetRecord[]> {
  return lessonDb.assets.where('lessonId').equals(lessonId).toArray();
}

export async function overwriteLessonWithPagesAndAssets(
  existingLessonId: number,
  input: SaveLessonInput,
): Promise<LessonRecord> {
  const now = Date.now();
  try {
    return await lessonDb.transaction(
      'rw',
      [lessonDb.lessons, lessonDb.pages, lessonDb.assets],
      async () => {
        const existing = await lessonDb.lessons.get(existingLessonId);
        const slug = existing?.slug ?? slugify(input.slug || input.title);
        const createdAt = existing?.createdAt ?? now;

        await lessonDb.assets.where('lessonId').equals(existingLessonId).delete();
        await lessonDb.pages.where('lessonId').equals(existingLessonId).delete();

        const updated: LessonRecord = {
          id: existingLessonId,
          subjectId: input.subjectId,
          title: input.title.trim(),
          slug,
          language: input.language,
          pageCount: input.pages.length,
          createdAt,
          updatedAt: now,
        };
        await lessonDb.lessons.put(updated);

        if (input.pages.length > 0) {
          await lessonDb.pages.bulkAdd(
            input.pages.map((p) => ({
              lessonId: existingLessonId,
              pageNumber: p.pageNumber,
              blocks: p.blocks,
            })),
          );
        }

        if (input.assets.length > 0) {
          await lessonDb.assets.bulkAdd(
            input.assets.map((a) => ({
              ...a,
              lessonId: existingLessonId,
            })),
          );
        }

        return updated;
      },
    );
  } catch (err) {
    if (err instanceof Error && (err.name === 'QuotaExceededError' || /quota/i.test(err.message))) {
      throw new Error(
        'Device storage is full (QuotaExceededError). Export and delete older lessons to free up space, then try again.',
      );
    }
    throw err;
  }
}

export async function deleteLessonCascade(lessonId: number): Promise<void> {
  await lessonDb.transaction(
    'rw',
    [lessonDb.lessons, lessonDb.pages, lessonDb.assets],
    async () => {
      await lessonDb.assets.where('lessonId').equals(lessonId).delete();
      await lessonDb.pages.where('lessonId').equals(lessonId).delete();
      await lessonDb.lessons.delete(lessonId);
    },
  );
}

// ---------------- Unified Backup & Sync Serialization ----------------

export interface SerializedLessonAsset {
  id: string;
  lessonId: number;
  pageNumber: number;
  mimeType: string;
  width: number;
  height: number;
  dataBase64: string;
}

export interface LessonDbExportPayload {
  subjects: SubjectRecord[];
  lessons: LessonRecord[];
  pages: LessonPageRecord[];
  assets: SerializedLessonAsset[];
}

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || 'image/jpeg' });
}

export async function exportLessonDbData(): Promise<LessonDbExportPayload> {
  await ensureDefaultSubjects();
  const [subjects, lessons, pages, rawAssets] = await Promise.all([
    lessonDb.subjects.toArray(),
    lessonDb.lessons.toArray(),
    lessonDb.pages.toArray(),
    lessonDb.assets.toArray(),
  ]);

  const assets: SerializedLessonAsset[] = [];
  for (const a of rawAssets) {
    const dataBase64 = await blobToBase64(a.blob);
    assets.push({
      id: a.id,
      lessonId: a.lessonId,
      pageNumber: a.pageNumber,
      mimeType: a.mimeType,
      width: a.width,
      height: a.height,
      dataBase64,
    });
  }

  return { subjects, lessons, pages, assets };
}

export async function importLessonDbData(
  payload: Partial<LessonDbExportPayload>,
): Promise<void> {
  if (seedPromise) {
    await seedPromise.catch(() => undefined);
  }
  const subjects = Array.isArray(payload.subjects) ? payload.subjects : [];
  const lessons = Array.isArray(payload.lessons) ? payload.lessons : [];
  const pages = Array.isArray(payload.pages) ? payload.pages : [];
  const rawAssets = Array.isArray(payload.assets) ? payload.assets : [];

  const decodedAssets: LessonAssetRecord[] = [];
  for (const a of rawAssets) {
    if (!a || typeof a.id !== 'string' || typeof a.dataBase64 !== 'string') continue;
    decodedAssets.push({
      id: a.id,
      lessonId: a.lessonId,
      pageNumber: a.pageNumber,
      mimeType: a.mimeType || 'image/jpeg',
      width: a.width || 0,
      height: a.height || 0,
      blob: base64ToBlob(a.dataBase64, a.mimeType || 'image/jpeg'),
    });
  }

  await lessonDb.transaction(
    'rw',
    [lessonDb.subjects, lessonDb.lessons, lessonDb.pages, lessonDb.assets],
    async () => {
      await lessonDb.assets.clear();
      await lessonDb.pages.clear();
      await lessonDb.lessons.clear();
      await lessonDb.subjects.clear();

      if (subjects.length > 0) await lessonDb.subjects.bulkPut(subjects);
      if (lessons.length > 0) await lessonDb.lessons.bulkPut(lessons);
      if (pages.length > 0) await lessonDb.pages.bulkPut(pages);
      if (decodedAssets.length > 0) await lessonDb.assets.bulkPut(decodedAssets);
    },
  );

  seedPromise = null;
  await ensureDefaultSubjects();
}

export async function clearLessonDbData(): Promise<void> {
  await lessonDb.transaction(
    'rw',
    [lessonDb.subjects, lessonDb.lessons, lessonDb.pages, lessonDb.assets],
    async () => {
      await lessonDb.assets.clear();
      await lessonDb.pages.clear();
      await lessonDb.lessons.clear();
      await lessonDb.subjects.clear();
    },
  );
  seedPromise = null;
}

export interface StructuredLessonExport {
  subjectSlug: string;
  lesson: LessonRecord;
  pages: LessonPageRecord[];
  assets: LessonAssetRecord[];
}

export async function exportLessonsStructured(): Promise<{
  subjects: SubjectRecord[];
  lessons: StructuredLessonExport[];
}> {
  await ensureDefaultSubjects();
  const [subjects, lessons, pages, assets] = await Promise.all([
    lessonDb.subjects.toArray(),
    lessonDb.lessons.toArray(),
    lessonDb.pages.toArray(),
    lessonDb.assets.toArray(),
  ]);

  const subjectById = new Map<number, SubjectRecord>();
  for (const s of subjects) {
    if (typeof s.id === 'number') subjectById.set(s.id, s);
  }

  const pagesByLesson = new Map<number, LessonPageRecord[]>();
  for (const p of pages) {
    const arr = pagesByLesson.get(p.lessonId) ?? [];
    arr.push(p);
    pagesByLesson.set(p.lessonId, arr);
  }

  const assetsByLesson = new Map<number, LessonAssetRecord[]>();
  for (const a of assets) {
    const arr = assetsByLesson.get(a.lessonId) ?? [];
    arr.push(a);
    assetsByLesson.set(a.lessonId, arr);
  }

  const structured: StructuredLessonExport[] = [];
  for (const lesson of lessons) {
    if (typeof lesson.id !== 'number') continue;
    const subjectSlug = subjectById.get(lesson.subjectId)?.slug ?? 'general';
    const lPages = (pagesByLesson.get(lesson.id) ?? []).sort((a, b) => a.pageNumber - b.pageNumber);
    const lAssets = assetsByLesson.get(lesson.id) ?? [];
    structured.push({ subjectSlug, lesson, pages: lPages, assets: lAssets });
  }

  return { subjects, lessons: structured };
}

export async function importLessonsStructured(params: {
  subjects: SubjectRecord[];
  lessons: Array<{
    lesson: LessonRecord;
    pages: LessonPageRecord[];
    assets: LessonAssetRecord[];
  }>;
}): Promise<void> {
  if (seedPromise) {
    await seedPromise.catch(() => undefined);
  }

  await lessonDb.transaction(
    'rw',
    [lessonDb.subjects, lessonDb.lessons, lessonDb.pages, lessonDb.assets],
    async () => {
      await lessonDb.assets.clear();
      await lessonDb.pages.clear();
      await lessonDb.lessons.clear();
      await lessonDb.subjects.clear();

      if (params.subjects.length > 0) {
        await lessonDb.subjects.bulkPut(params.subjects);
      }

      for (const item of params.lessons) {
        await lessonDb.lessons.put(item.lesson);
        if (item.pages.length > 0) {
          await lessonDb.pages.bulkPut(item.pages);
        }
        if (item.assets.length > 0) {
          await lessonDb.assets.bulkPut(item.assets);
        }
      }
    },
  );

  seedPromise = null;
  await ensureDefaultSubjects();
}
