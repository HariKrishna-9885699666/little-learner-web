import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileUp,
  Loader2,
  Settings,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { SettingsModal } from '../components/SettingsModal';
import {
  getSubjectBySlug,
  saveLessonWithPagesAndAssets,
  slugify,
  type ContentBlock,
  type LessonAssetRecord,
  type LessonLanguage,
  type SubjectRecord,
} from '../db/lessonDb';
import { newId } from '../lib/ids';
import { extractPageWithGemini, runWithConcurrency } from '../services/geminiExtractor';
import {
  cropDiagramFromCanvas,
  disposeCanvas,
  downscaleCanvasToJpeg,
  MAX_PDF_PAGES,
  openPdfFile,
  renderPageHighRes,
  type OpenedPdfHandle,
} from '../services/pdfProcessor';
import { getVisionSettings, hasVisionApiKey } from '../services/settings';

type PageJobStatus = 'queued' | 'rendering' | 'extracting' | 'cropping' | 'done' | 'error';

interface PageProgress {
  pageNumber: number;
  status: PageJobStatus;
  blockCount: number;
  diagramCount: number;
  error?: string;
}

const BATCH_SIZE = 2;

export function ImportLessonPage({ subjectSlug: subjectSlugProp }: { subjectSlug?: string } = {}) {
  const { subjectSlug: subjectSlugParam } = useParams<{ subjectSlug: string }>();
  const subjectSlug = subjectSlugProp ?? subjectSlugParam;
  const navigate = useNavigate();

  const [subject, setSubject] = useState<SubjectRecord | null>(null);
  const [loadedSubject, setLoadedSubject] = useState(false);

  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState<LessonLanguage>('en');
  const [file, setFile] = useState<File | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [apiConfigured, setApiConfigured] = useState(() => hasVisionApiKey());

  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pageStatuses, setPageStatuses] = useState<PageProgress[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!subjectSlug) return;
    let active = true;
    void getSubjectBySlug(subjectSlug).then((row) => {
      if (!active) return;
      setSubject(row ?? null);
      if (row?.slug === 'hindi') setLanguage('hi');
      else if (row?.slug === 'telugu') setLanguage('te');
      setLoadedSubject(true);
    });
    return () => {
      active = false;
    };
  }, [subjectSlug]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const updatePageStatus = (pageNumber: number, patch: Partial<PageProgress>) => {
    setPageStatuses((prev) =>
      prev.map((p) => (p.pageNumber === pageNumber ? { ...p, ...patch } : p)),
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    setErrorMessage(null);
    if (selected && !title.trim()) {
      const base = selected.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
      setTitle(base);
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleStartImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!subject?.id || !subjectSlug) {
      setErrorMessage('Subject not found.');
      return;
    }

    const settings = getVisionSettings();
    if (!settings.apiKey && !settings.customEndpoint) {
      setSettingsOpen(true);
      return;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage('Please enter a lesson title.');
      return;
    }
    if (!file) {
      setErrorMessage('Please select a scanned textbook PDF file.');
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    setPageStatuses([]);

    let pdfHandle: OpenedPdfHandle | null = null;

    try {
      pdfHandle = await openPdfFile(file);
      const { pdfDoc } = pdfHandle;
      const totalPages = pdfDoc.numPages;

      const initialStatuses: PageProgress[] = Array.from({ length: totalPages }, (_, i) => ({
        pageNumber: i + 1,
        status: 'queued',
        blockCount: 0,
        diagramCount: 0,
      }));
      setPageStatuses(initialStatuses);

      const extractedPages: Array<{ pageNumber: number; blocks: ContentBlock[] }> = [];
      const allAssets: Array<Omit<LessonAssetRecord, 'lessonId'>> = [];

      // Memory-safe streaming loop: process bounded batches of 2 pages at a time,
      // disposing every high-res canvas immediately after its batch finishes.
      for (let start = 1; start <= totalPages; start += BATCH_SIZE) {
        if (controller.signal.aborted) {
          throw new DOMException('Import cancelled', 'AbortError');
        }

        const batchPageNums: number[] = [];
        for (let p = start; p < start + BATCH_SIZE && p <= totalPages; p++) {
          batchPageNums.push(p);
        }

        const renderedCanvases = new Map<number, HTMLCanvasElement>();
        const downscaledImages = new Map<number, string>();

        try {
          // 1. Render batch pages at scale 2.0 (honoring page.rotate) and downscale for Vision AI
          for (const pageNum of batchPageNums) {
            if (controller.signal.aborted) {
              throw new DOMException('Import cancelled', 'AbortError');
            }
            updatePageStatus(pageNum, { status: 'rendering' });
            const canvas = await renderPageHighRes(pdfDoc, pageNum);
            renderedCanvases.set(pageNum, canvas);
            const downscaled = downscaleCanvasToJpeg(canvas);
            downscaledImages.set(pageNum, downscaled.base64);
          }

          // 2. Run Gemini Vision extraction across the batch with bounded concurrency (2)
          await runWithConcurrency(batchPageNums, BATCH_SIZE, async (pageNum) => {
            if (controller.signal.aborted) {
              throw new DOMException('Import cancelled', 'AbortError');
            }
            updatePageStatus(pageNum, { status: 'extracting' });
            const base64Jpeg = downscaledImages.get(pageNum);
            const highResCanvas = renderedCanvases.get(pageNum);

            if (!base64Jpeg || !highResCanvas) {
              throw new Error(`Missing rendered canvas for page ${pageNum}`);
            }

            try {
              const result = await extractPageWithGemini({
                base64Jpeg,
                pageNumber: pageNum,
                languageHint: language,
                settings,
                signal: controller.signal,
              });

              updatePageStatus(pageNum, { status: 'cropping' });

              const blocks: ContentBlock[] = [];
              let diagramCount = 0;

              for (const rawBlock of result.blocks) {
                const blockId = newId();
                if (rawBlock.type === 'diagram' && rawBlock.box2d) {
                  const cropped = await cropDiagramFromCanvas(highResCanvas, rawBlock.box2d);
                  if (cropped) {
                    const assetId = newId();
                    allAssets.push({
                      id: assetId,
                      pageNumber: pageNum,
                      mimeType: cropped.mimeType,
                      width: cropped.width,
                      height: cropped.height,
                      blob: cropped.blob,
                    });
                    diagramCount += 1;
                    blocks.push({
                      id: blockId,
                      type: 'diagram',
                      content: rawBlock.content,
                      box2d: rawBlock.box2d,
                      assetId,
                    });
                    continue;
                  }
                }

                blocks.push({
                  id: blockId,
                  type: rawBlock.type,
                  content: rawBlock.content,
                  ...(rawBlock.box2d ? { box2d: rawBlock.box2d } : {}),
                });
              }

              extractedPages.push({ pageNumber: pageNum, blocks });
              updatePageStatus(pageNum, {
                status: 'done',
                blockCount: blocks.length,
                diagramCount,
              });
            } catch (pageErr) {
              if (pageErr instanceof DOMException && pageErr.name === 'AbortError') {
                throw pageErr;
              }
              const errMsg =
                pageErr instanceof Error ? pageErr.message : 'Failed to extract this page.';
              extractedPages.push({
                pageNumber: pageNum,
                blocks: [
                  {
                    id: newId(),
                    type: 'text',
                    content: `> **Page ${pageNum} extraction failed:** ${errMsg}`,
                  },
                ],
              });
              updatePageStatus(pageNum, { status: 'error', error: errMsg });
            }
          });
        } finally {
          // Immediately free high-res canvas bitmap memory before moving to next batch
          for (const canvas of renderedCanvases.values()) {
            disposeCanvas(canvas);
          }
          renderedCanvases.clear();
          downscaledImages.clear();
        }
      }

      if (controller.signal.aborted) {
        throw new DOMException('Import cancelled', 'AbortError');
      }

      extractedPages.sort((a, b) => a.pageNumber - b.pageNumber);

      setSaving(true);
      const savedLesson = await saveLessonWithPagesAndAssets({
        subjectId: subject.id,
        title: trimmedTitle,
        slug: slugify(trimmedTitle),
        language,
        pages: extractedPages,
        assets: allAssets,
      });

      navigate(`/subjects/${subjectSlug}/lessons/${savedLesson.slug}`, { replace: true });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage('Import cancelled.');
      } else {
        setErrorMessage(err instanceof Error ? err.message : 'Could not import PDF.');
      }
    } finally {
      if (pdfHandle) {
        await pdfHandle.destroy().catch(() => undefined);
      }
      abortRef.current = null;
      setRunning(false);
      setSaving(false);
    }
  };

  if (subjectSlug && !loadedSubject) {
    return (
      <p className="muted" role="status">
        Loading…
      </p>
    );
  }

  if (!subject || !subjectSlug) {
    return (
      <div className="empty-state">
        <p>Subject not found.</p>
        <Link to="/subjects" className="btn btn--primary">
          Back to Subjects
        </Link>
      </div>
    );
  }

  const completedCount = pageStatuses.filter(
    (p) => p.status === 'done' || p.status === 'error',
  ).length;
  const totalCount = pageStatuses.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="page">
      <header className="editor-topbar">
        <Link to={`/subjects/${subjectSlug}`} className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          {subject.name}
        </Link>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings size={15} aria-hidden="true" />
          <span>API Settings</span>
        </button>
      </header>

      <header className="page-header">
        <div>
          <h1>Import PDF Lesson · {subject.name}</h1>
          <p className="muted">
            Upload a scanned textbook chapter (up to 50 MB / {MAX_PDF_PAGES} pages). Pages stream
            in memory-safe batches of {BATCH_SIZE} and stay stored locally on this device.
          </p>
        </div>
      </header>

      {!apiConfigured ? (
        <div className="lesson-status-banner lesson-status-banner--warn" role="status">
          <AlertTriangle size={18} aria-hidden="true" />
          <span style={{ flex: 1 }}>
            Configure your Gemini API key &amp; Model ID once before importing a scanned PDF.
          </span>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => setSettingsOpen(true)}
          >
            Configure Key
          </button>
        </div>
      ) : null}

      <form className="card section" onSubmit={(e) => void handleStartImport(e)}>
        <div className="import-form-grid">
          <div className="field">
            <label htmlFor="lesson-title">Lesson Title</label>
            <input
              id="lesson-title"
              className="input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Chapter 5: Division"
              disabled={running}
              required
            />
            {title.trim() ? (
              <span className="muted" style={{ fontSize: '0.8rem' }}>
                Slug: <code>{slugify(title)}</code>
              </span>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor="lesson-language">Primary Script / Language</label>
            <select
              id="lesson-language"
              className="select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LessonLanguage)}
              disabled={running}
            >
              <option value="en">English (with Maths / Tables)</option>
              <option value="hi">Hindi · हिन्दी (Devanagari)</option>
              <option value="te">Telugu · తెలుగు</option>
              <option value="mixed">Mixed / Multilingual</option>
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="lesson-pdf-file">Scanned Textbook PDF</label>
          <input
            id="lesson-pdf-file"
            className="input"
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleFileChange}
            disabled={running}
            required
          />
          {file ? (
            <span className="muted" style={{ fontSize: '0.82rem' }}>
              Selected: <strong>{file.name}</strong> ({(file.size / (1024 * 1024)).toFixed(2)} MB)
            </span>
          ) : null}
        </div>

        {errorMessage ? (
          <div className="lesson-status-banner lesson-status-banner--err" role="alert">
            <XCircle size={17} aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
          {running ? (
            <button type="button" className="btn btn--danger" onClick={handleCancel}>
              Cancel Import
            </button>
          ) : (
            <button type="submit" className="btn btn--primary" disabled={!file || !title.trim()}>
              <Sparkles size={16} aria-hidden="true" />
              <span>Start Digitizing PDF</span>
            </button>
          )}
        </div>
      </form>

      {pageStatuses.length > 0 ? (
        <section className="card section" aria-labelledby="import-progress-heading">
          <div className="section-head">
            <h2 id="import-progress-heading" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileUp size={18} aria-hidden="true" />
              <span>
                {saving
                  ? 'Saving lesson to device…'
                  : `Extracting pages (${completedCount} / ${totalCount})`}
              </span>
            </h2>
            <span className="grade-pill" style={{ marginBottom: 0 }}>
              {progressPct}%
            </span>
          </div>

          <div className="import-progress-bar" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
            <div className="import-progress-bar__fill" style={{ width: `${progressPct}%` }} />
          </div>

          <ul className="import-page-list">
            {pageStatuses.map((p) => (
              <li key={p.pageNumber} className={`import-page-item import-page-item--${p.status}`}>
                <span className="import-page-item__num">Page {p.pageNumber}</span>
                <span className="import-page-item__status">
                  {p.status === 'done' ? (
                    <>
                      <CheckCircle2 size={15} aria-hidden="true" />
                      <span>
                        {p.blockCount} blocks
                        {p.diagramCount > 0 ? ` · ${p.diagramCount} diagram${p.diagramCount === 1 ? '' : 's'}` : ''}
                      </span>
                    </>
                  ) : p.status === 'error' ? (
                    <>
                      <XCircle size={15} aria-hidden="true" />
                      <span>{p.error || 'Extraction failed'}</span>
                    </>
                  ) : p.status === 'queued' ? (
                    <span>Queued</span>
                  ) : (
                    <>
                      <Loader2 size={15} className="spin" aria-hidden="true" />
                      <span>
                        {p.status === 'rendering'
                          ? 'Rendering high-res…'
                          : p.status === 'extracting'
                            ? 'Extracting text & math…'
                            : 'Cropping diagrams…'}
                      </span>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {settingsOpen ? (
        <SettingsModal
          onClose={() => setSettingsOpen(false)}
          onSaved={() => setApiConfigured(hasVisionApiKey())}
        />
      ) : null}
    </div>
  );
}
