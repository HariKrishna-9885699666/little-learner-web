import type { BlockType, LessonLanguage } from '../db/lessonDb';
import { buildGeminiEndpoint, type VisionSettings } from './settings';

export interface ExtractedRawBlock {
  type: BlockType;
  content: string;
  box2d?: [number, number, number, number];
}

export interface ExtractedPageResult {
  detectedLanguage?: LessonLanguage;
  blocks: ExtractedRawBlock[];
}

const VALID_BLOCK_TYPES = new Set<BlockType>([
  'heading',
  'text',
  'math',
  'table',
  'diagram',
  'exercise',
]);

const VALID_LANGUAGES = new Set<LessonLanguage>(['en', 'hi', 'te', 'mixed']);

const SYSTEM_PROMPT = `You are a high-precision multilingual textbook digitization engine for elementary and middle school chapters.
Extract ALL educational content from the scanned textbook page in exact top-to-bottom, left-to-right reading order (if a page has multiple columns, complete the left column before the right column).

STRICT SCRIPT FIDELITY:
- Transcribe English, Hindi (Devanagari), and Telugu text strictly verbatim in its original Unicode script.
- NEVER translate, transliterate, romanize, or summarize any text.

BLOCK CLASSIFICATION RULES:
- "heading": Section or chapter titles using Markdown #, ##, or ###.
- "text": Body paragraphs, bulleted/numbered lists, definitions, and callout boxes in Markdown.
- "math": Mathematical equations, formulas, or worked arithmetic steps using standard LaTeX delimiters ($$...$$ for block equations, $...$ for inline math).
- "table": Structured textbook tables or grids using GitHub-Flavored Markdown (GFM) pipe tables.
- "exercise": Practice questions, numbered problems, fill-in-the-blanks, or activity prompts.
- "diagram": Non-text illustrations, geometry figures, number lines, charts, maps, or labeled pictures. Return a tight bounding box [ymin, xmin, ymax, xmax] normalized to 0..1000 that includes any labels attached to the graphic, plus a concise "content" caption/alt-text describing the diagram.

EXCLUSIONS:
- Omit decorative page borders, scanner shadows, staple marks, and repetitive running page footers/watermarks unless they carry instructional content.`;

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    detectedLanguage: {
      type: 'STRING',
      enum: ['en', 'hi', 'te', 'mixed'],
    },
    blocks: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          type: {
            type: 'STRING',
            enum: ['heading', 'text', 'math', 'table', 'diagram', 'exercise'],
          },
          content: { type: 'STRING' },
          box2d: {
            type: 'ARRAY',
            items: { type: 'INTEGER' },
          },
        },
        required: ['type', 'content'],
      },
    },
  },
  required: ['blocks'],
};

/**
 * Sanitizes extracted Markdown/LaTeX strings so literal currency `$` amounts
 * (like `$12`, `$4.50`, `USD $5`) do not falsely trigger KaTeX math mode,
 * while preserving intentional `$...$` and `$$...$$` math expressions.
 */
export function sanitizeExtractedContent(raw: string, type: BlockType): string {
  let text = raw.replace(/\r\n/g, '\n').trim();
  if (!text) return '';

  // For pure math blocks, wrap in $$...$$ if the model omitted delimiters
  if (type === 'math') {
    const hasDelimiters = /^\$\$[\s\S]*\$\$$/.test(text) || /\$[^$\n]+\$/.test(text);
    if (!hasDelimiters) {
      text = `$$\n${text}\n$$`;
    }
    return text;
  }

  // Escape literal currency values like "$12", "$1,250.50", "$ 50" when they are not closed
  // by a matching math delimiter on the same line, or when followed by digits + space/punctuation.
  // Preserve $$...$$ display math blocks intact.
  const segments = text.split(/(\$\$[\s\S]*?\$\$)/g);
  return segments
    .map((seg) => {
      if (seg.startsWith('$$') && seg.endsWith('$$')) return seg;
      // Escape currency patterns such as "$5", "$12.50", "$1,000" when not followed by LaTeX operators/closing $
      return seg.replace(/(?<!\\)\$(\d[\d,]*(?:\.\d+)?)(?![^$\n]*\$)/g, '\\$$1');
    })
    .join('');
}

function normalizeBox2d(raw: unknown): [number, number, number, number] | undefined {
  if (!Array.isArray(raw) || raw.length !== 4) return undefined;
  const nums = raw.map((n) => Number(n));
  if (nums.some((n) => !Number.isFinite(n))) return undefined;
  const [ymin, xmin, ymax, xmax] = nums.map((n) => Math.max(0, Math.min(1000, Math.round(n))));
  if (ymax <= ymin || xmax <= xmin) return undefined;
  return [ymin, xmin, ymax, xmax];
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

const BACKOFF_DELAYS_MS = [2000, 4000, 8000];

export async function extractPageWithGemini(params: {
  base64Jpeg: string;
  pageNumber: number;
  languageHint: LessonLanguage;
  settings: VisionSettings;
  signal?: AbortSignal;
}): Promise<ExtractedPageResult> {
  const { base64Jpeg, pageNumber, languageHint, settings, signal } = params;
  const endpoint = buildGeminiEndpoint(settings);

  const languageNote =
    languageHint === 'hi'
      ? 'Primary script on this page is Hindi (Devanagari). Preserve all Devanagari characters and matras verbatim.'
      : languageHint === 'te'
        ? 'Primary script on this page is Telugu. Preserve all Telugu characters and gunintalu/ottulu verbatim.'
        : languageHint === 'mixed'
          ? 'This page contains mixed scripts (English and/or Hindi/Telugu). Preserve every script verbatim.'
          : 'Primary language on this page is English (may include math notation).';

  const requestBody = {
    systemInstruction: {
      parts: [{ text: SYSTEM_PROMPT }],
    },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Digitize textbook page ${pageNumber}. ${languageNote} Return strictly valid JSON matching the schema.`,
          },
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Jpeg,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
    },
  };

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= BACKOFF_DELAYS_MS.length; attempt++) {
    if (signal?.aborted) {
      throw new DOMException('Import cancelled', 'AbortError');
    }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(settings.customEndpoint && settings.apiKey
            ? { 'x-gemini-api-key': settings.apiKey }
            : {}),
        },
        body: JSON.stringify(requestBody),
        signal,
      });

      if (res.status === 429 || res.status === 503) {
        if (attempt < BACKOFF_DELAYS_MS.length) {
          await sleep(BACKOFF_DELAYS_MS[attempt], signal);
          continue;
        }
        throw new Error(`Vision API rate-limited or busy (HTTP ${res.status}).`);
      }

      if (!res.ok) {
        const errPayload = (await res.json().catch(() => ({}))) as {
          error?: { message?: string };
        };
        const msg = errPayload.error?.message || `Vision API returned HTTP ${res.status}.`;
        throw new Error(msg);
      }

      const payload = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };

      const rawText = payload.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim();

      if (!rawText) {
        throw new Error(`Page ${pageNumber}: Vision API returned an empty response.`);
      }

      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawText) as {
        detectedLanguage?: unknown;
        blocks?: unknown;
      };

      const rawBlocks = Array.isArray(parsed.blocks) ? parsed.blocks : [];
      const blocks: ExtractedRawBlock[] = [];

      for (const item of rawBlocks) {
        if (!item || typeof item !== 'object') continue;
        const rec = item as Record<string, unknown>;
        const rawType = typeof rec.type === 'string' ? (rec.type as BlockType) : 'text';
        const type: BlockType = VALID_BLOCK_TYPES.has(rawType) ? rawType : 'text';
        const content =
          typeof rec.content === 'string' ? sanitizeExtractedContent(rec.content, type) : '';
        const box2d = type === 'diagram' ? normalizeBox2d(rec.box2d) : undefined;

        if (!content && !box2d) continue;
        blocks.push({
          type,
          content: content || (type === 'diagram' ? 'Textbook diagram' : ''),
          ...(box2d ? { box2d } : {}),
        });
      }

      const detectedLanguage =
        typeof parsed.detectedLanguage === 'string' &&
        VALID_LANGUAGES.has(parsed.detectedLanguage as LessonLanguage)
          ? (parsed.detectedLanguage as LessonLanguage)
          : undefined;

      return { detectedLanguage, blocks };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      lastError = err instanceof Error ? err : new Error('Unknown extraction error');
      // Retry on transient network errors
      if (attempt < BACKOFF_DELAYS_MS.length && /network|fetch|timeout/i.test(lastError.message)) {
        await sleep(BACKOFF_DELAYS_MS[attempt], signal);
        continue;
      }
      throw lastError;
    }
  }

  throw lastError ?? new Error(`Failed to extract page ${pageNumber}.`);
}

/**
 * Runs async tasks with bounded concurrency (default 2) to respect Gemini Flash rate limits
 * and keep memory overhead bounded.
 */
export async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  async function runNext(): Promise<void> {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await worker(items[current], current);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => runNext());
  await Promise.all(workers);
  return results;
}
