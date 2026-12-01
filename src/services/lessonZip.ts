import {
  getAllLessonAssets,
  getAllLessonPages,
  getLessonBySlug,
  lessonDb,
  overwriteLessonWithPagesAndAssets,
  saveLessonWithPagesAndAssets,
  slugify,
  type BlockType,
  type ContentBlock,
  type LessonAssetRecord,
  type LessonLanguage,
  type LessonRecord,
} from '../db/lessonDb';
import { newId } from '../lib/ids';

const ARCHIVE_VERSION = 1;

interface ArchiveAssetManifest {
  id: string;
  pageNumber: number;
  mimeType: string;
  width: number;
  height: number;
  path: string;
}

interface LessonArchiveManifest {
  version: number;
  exportedAt: string;
  subjectSlug?: string;
  lesson: {
    title: string;
    slug: string;
    language: LessonLanguage;
    pageCount: number;
  };
  pages: Array<{
    pageNumber: number;
    blocks: ContentBlock[];
  }>;
  assets: ArchiveAssetManifest[];
}

export interface ParsedLessonArchive {
  manifest: LessonArchiveManifest;
  assetBlobs: Map<string, Blob>;
}

export type ConflictResolution = 'overwrite' | 'copy' | 'skip';

// ---------------- Minimal zero-dependency ZIP writer & reader ----------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipBlob(entries: Array<{ name: string; data: Uint8Array }>): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const crc = crc32(entry.data);
    const size = entry.data.length;

    // Local file header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const ldv = new DataView(localHeader.buffer);
    ldv.setUint32(0, 0x04034b50, true); // signature
    ldv.setUint16(4, 20, true); // version needed
    ldv.setUint16(6, 0x0800, true); // UTF-8 flag
    ldv.setUint16(8, 0, true); // method 0 (STORE)
    ldv.setUint16(10, 0, true); // mod time
    ldv.setUint16(12, 0, true); // mod date
    ldv.setUint32(14, crc, true);
    ldv.setUint32(18, size, true);
    ldv.setUint32(22, size, true);
    ldv.setUint16(26, nameBytes.length, true);
    ldv.setUint16(28, 0, true); // extra length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, entry.data);

    // Central directory header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cdv = new DataView(centralHeader.buffer);
    cdv.setUint32(0, 0x02014b50, true); // signature
    cdv.setUint16(4, 20, true); // version made by
    cdv.setUint16(6, 20, true); // version needed
    cdv.setUint16(8, 0x0800, true); // UTF-8 flag
    cdv.setUint16(10, 0, true); // method 0 (STORE)
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 0, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, size, true);
    cdv.setUint32(24, size, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true); // extra
    cdv.setUint16(32, 0, true); // comment
    cdv.setUint16(34, 0, true); // disk start
    cdv.setUint16(36, 0, true); // internal attrs
    cdv.setUint32(38, 0, true); // external attrs
    cdv.setUint32(42, offset, true); // local header offset
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + entry.data.length;
  }

  let centralSize = 0;
  for (const part of centralParts) centralSize += part.length;

  // End of Central Directory (22 bytes)
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(4, 0, true);
  edv.setUint16(6, 0, true);
  edv.setUint16(8, entries.length, true);
  edv.setUint16(10, entries.length, true);
  edv.setUint32(12, centralSize, true);
  edv.setUint32(16, offset, true);
  edv.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [...localParts, ...centralParts, eocd].map(
    (u8) => u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) as ArrayBuffer,
  );
  return new Blob(blobParts, { type: 'application/zip' });
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser does not support reading compressed ZIP entries.');
  }
  const copy = compressed.buffer.slice(
    compressed.byteOffset,
    compressed.byteOffset + compressed.byteLength,
  ) as ArrayBuffer;
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}

async function readZipEntries(buffer: ArrayBuffer): Promise<Map<string, Uint8Array>> {
  const bytes = new Uint8Array(buffer);
  const dv = new DataView(buffer);
  const decoder = new TextDecoder('utf-8');

  // Locate End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error('This file is not a valid ZIP archive.');
  }

  const totalEntries = dv.getUint16(eocdOffset + 10, true);
  const centralDirOffset = dv.getUint32(eocdOffset + 16, true);
  const entries = new Map<string, Uint8Array>();

  let pos = centralDirOffset;
  for (let i = 0; i < totalEntries; i++) {
    if (pos + 46 > bytes.length || dv.getUint32(pos, true) !== 0x02014b50) {
      throw new Error('Corrupted ZIP central directory.');
    }

    const method = dv.getUint16(pos + 10, true);
    const compressedSize = dv.getUint32(pos + 20, true);
    const nameLen = dv.getUint16(pos + 28, true);
    const extraLen = dv.getUint16(pos + 30, true);
    const commentLen = dv.getUint16(pos + 32, true);
    const localOffset = dv.getUint32(pos + 42, true);

    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    pos += 46 + nameLen + extraLen + commentLen;

    if (name.endsWith('/')) continue; // directory entry

    if (localOffset + 30 > bytes.length || dv.getUint32(localOffset, true) !== 0x04034b50) {
      throw new Error(`Corrupted ZIP entry: ${name}`);
    }
    const localNameLen = dv.getUint16(localOffset + 26, true);
    const localExtraLen = dv.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compressedSize);

    let content: Uint8Array;
    if (method === 0) {
      content = new Uint8Array(rawSlice);
    } else if (method === 8) {
      content = await inflateRaw(rawSlice);
    } else {
      throw new Error(`Unsupported ZIP compression method (${method}) for ${name}.`);
    }

    entries.set(name, content);
  }

  return entries;
}

// ---------------- Lesson Export & Import ----------------

function extForMime(mimeType: string): string {
  if (mimeType === 'image/webp') return 'webp';
  if (mimeType === 'image/png') return 'png';
  return 'jpg';
}

export async function exportLessonToZip(subjectSlug: string, lessonId: number): Promise<void> {
  const lesson = await lessonDb.lessons.get(lessonId);
  if (!lesson) throw new Error('Lesson not found.');

  const [pages, assets] = await Promise.all([
    getAllLessonPages(lessonId),
    getAllLessonAssets(lessonId),
  ]);

  const assetManifest: ArchiveAssetManifest[] = [];
  const zipEntries: Array<{ name: string; data: Uint8Array }> = [];

  for (const asset of assets) {
    const ext = extForMime(asset.mimeType);
    const path = `assets/${asset.id}.${ext}`;
    assetManifest.push({
      id: asset.id,
      pageNumber: asset.pageNumber,
      mimeType: asset.mimeType,
      width: asset.width,
      height: asset.height,
      path,
    });
    const bytes = new Uint8Array(await asset.blob.arrayBuffer());
    zipEntries.push({ name: path, data: bytes });
  }

  const manifest: LessonArchiveManifest = {
    version: ARCHIVE_VERSION,
    exportedAt: new Date().toISOString(),
    subjectSlug,
    lesson: {
      title: lesson.title,
      slug: lesson.slug,
      language: lesson.language,
      pageCount: pages.length,
    },
    pages: pages.map((p) => ({
      pageNumber: p.pageNumber,
      blocks: p.blocks,
    })),
    assets: assetManifest,
  };

  const manifestBytes = new TextEncoder().encode(JSON.stringify(manifest, null, 2));
  zipEntries.unshift({ name: 'lesson.json', data: manifestBytes });

  const zipBlob = buildZipBlob(zipEntries);
  const filename = `${slugify(subjectSlug)}-${slugify(lesson.slug)}.zip`;

  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const VALID_LANGUAGES = new Set<LessonLanguage>(['en', 'hi', 'te', 'mixed']);
const VALID_BLOCK_TYPES = new Set<BlockType>([
  'heading',
  'text',
  'math',
  'table',
  'diagram',
  'exercise',
]);

export async function parseLessonZip(file: File): Promise<ParsedLessonArchive> {
  const buffer = await file.arrayBuffer();
  const entries = await readZipEntries(buffer);

  const manifestBytes = entries.get('lesson.json');
  if (!manifestBytes) {
    throw new Error('Invalid lesson archive: missing lesson.json.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder('utf-8').decode(manifestBytes));
  } catch {
    throw new Error('Invalid lesson archive: lesson.json is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid lesson archive format.');
  }

  const obj = parsed as Partial<LessonArchiveManifest>;
  if (!obj.lesson || typeof obj.lesson.title !== 'string' || !Array.isArray(obj.pages)) {
    throw new Error('Invalid lesson archive: missing lesson metadata or pages.');
  }

  const language: LessonLanguage = VALID_LANGUAGES.has(obj.lesson.language as LessonLanguage)
    ? (obj.lesson.language as LessonLanguage)
    : 'en';

  const pages = obj.pages
    .filter((p): p is { pageNumber: number; blocks: ContentBlock[] } => {
      return Boolean(p && typeof p.pageNumber === 'number' && Array.isArray(p.blocks));
    })
    .map((p) => ({
      pageNumber: p.pageNumber,
      blocks: p.blocks
        .filter((b): b is ContentBlock => Boolean(b && typeof b.content === 'string'))
        .map((b) => ({
          id: typeof b.id === 'string' && b.id ? b.id : newId(),
          type: VALID_BLOCK_TYPES.has(b.type) ? b.type : 'text',
          content: b.content,
          ...(Array.isArray(b.box2d) && b.box2d.length === 4 ? { box2d: b.box2d } : {}),
          ...(typeof b.assetId === 'string' && b.assetId ? { assetId: b.assetId } : {}),
        })),
    }))
    .sort((a, b) => a.pageNumber - b.pageNumber);

  const assetBlobs = new Map<string, Blob>();
  const assets: ArchiveAssetManifest[] = [];

  for (const item of Array.isArray(obj.assets) ? obj.assets : []) {
    if (!item || typeof item.id !== 'string' || typeof item.path !== 'string') continue;
    const raw = entries.get(item.path);
    if (!raw) continue;
    const mimeType = typeof item.mimeType === 'string' ? item.mimeType : 'image/jpeg';
    const copy = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer;
    assetBlobs.set(item.id, new Blob([copy], { type: mimeType }));
    assets.push({
      id: item.id,
      pageNumber: typeof item.pageNumber === 'number' ? item.pageNumber : 1,
      mimeType,
      width: typeof item.width === 'number' ? item.width : 0,
      height: typeof item.height === 'number' ? item.height : 0,
      path: item.path,
    });
  }

  return {
    manifest: {
      version: typeof obj.version === 'number' ? obj.version : ARCHIVE_VERSION,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      subjectSlug: typeof obj.subjectSlug === 'string' ? obj.subjectSlug : undefined,
      lesson: {
        title: obj.lesson.title.trim() || 'Imported Lesson',
        slug: slugify(obj.lesson.slug || obj.lesson.title),
        language,
        pageCount: pages.length,
      },
      pages,
      assets,
    },
    assetBlobs,
  };
}

export async function checkLessonImportConflict(
  subjectId: number,
  archive: ParsedLessonArchive,
): Promise<LessonRecord | undefined> {
  return getLessonBySlug(subjectId, archive.manifest.lesson.slug);
}

export async function commitLessonZipImport(params: {
  subjectId: number;
  archive: ParsedLessonArchive;
  existingLesson?: LessonRecord;
  resolution: ConflictResolution;
}): Promise<LessonRecord | null> {
  const { subjectId, archive, existingLesson, resolution } = params;
  if (resolution === 'skip') return null;

  // Remap asset IDs on 'copy' so copied lessons never share primary keys in `assets`
  const idMap = new Map<string, string>();
  const remappedAssets: Array<Omit<LessonAssetRecord, 'lessonId'>> = [];

  for (const meta of archive.manifest.assets) {
    const blob = archive.assetBlobs.get(meta.id);
    if (!blob) continue;
    const nextAssetId = newId();
    idMap.set(meta.id, nextAssetId);
    remappedAssets.push({
      id: nextAssetId,
      pageNumber: meta.pageNumber,
      mimeType: meta.mimeType,
      width: meta.width,
      height: meta.height,
      blob,
    });
  }

  const remappedPages = archive.manifest.pages.map((p) => ({
    pageNumber: p.pageNumber,
    blocks: p.blocks.map((b) => ({
      ...b,
      id: newId(),
      ...(b.assetId && idMap.has(b.assetId) ? { assetId: idMap.get(b.assetId) } : {}),
    })),
  }));

  if (resolution === 'overwrite' && existingLesson?.id) {
    return overwriteLessonWithPagesAndAssets(existingLesson.id, {
      subjectId,
      title: archive.manifest.lesson.title,
      slug: existingLesson.slug,
      language: archive.manifest.lesson.language,
      pages: remappedPages,
      assets: remappedAssets,
    });
  }

  const title =
    resolution === 'copy' && existingLesson
      ? `${archive.manifest.lesson.title} (Copy)`
      : archive.manifest.lesson.title;

  return saveLessonWithPagesAndAssets({
    subjectId,
    title,
    slug: slugify(title),
    language: archive.manifest.lesson.language,
    pages: remappedPages,
    assets: remappedAssets,
  });
}
