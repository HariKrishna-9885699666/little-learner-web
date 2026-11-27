import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookMarked, Download, FileText, Plus } from 'lucide-react';
import type { CanvasMode } from '../components/DrawingCanvas';
import { DrawingCanvas, type DrawingCanvasHandle } from '../components/DrawingCanvas';
import { DrawToolbar } from '../components/DrawToolbar';
import { SaveStatus } from '../components/SaveStatus';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAutosave } from '../hooks/useAutosave';
import { getDb } from '../db/database';
import {
  getNotePage,
  listNotePages,
  saveNotebook,
  saveNotePage,
  setLastOpened,
} from '../db/store';
import { newId } from '../lib/ids';
import { downloadNotebookPdf } from '../lib/exportPdf';
import type { MathStickerKind, Notebook, NotePage, PageBackground } from '../types';

export function NoteEditorPage() {
  const { pageId } = useParams<{ pageId: string }>();
  const navigate = useNavigate();
  const canvasRef = useRef<DrawingCanvasHandle>(null);
  const [page, setPage] = useState<NotePage | null>(null);
  const [notebook, setNotebook] = useState<Notebook | null>(null);
  const [siblingPages, setSiblingPages] = useState<NotePage[]>([]);
  const [mode, setMode] = useState<CanvasMode>('draw');
  const [color, setColor] = useState('#1e2433');
  const [penWidth, setPenWidth] = useState(4);
  const [stickerKind, setStickerKind] = useState<MathStickerKind>('ruler');
  const [confirmClear, setConfirmClear] = useState(false);
  const [toolbarVer, setToolbarVer] = useState(0);

  const persist = useCallback(async (p: NotePage | null) => {
    if (p) await saveNotePage(p);
  }, []);

  const saveState = useAutosave(page, persist);

  useEffect(() => {
    if (!pageId) return;
    void (async () => {
      const p = await getNotePage(pageId);
      if (!p) {
        navigate('/notes');
        return;
      }
      setPage(p);
      void setLastOpened('note', p.id);
      const db = await getDb();
      const nb = await db.get('notebooks', p.notebookId);
      setNotebook(nb ?? null);
      const siblings = await listNotePages(p.notebookId);
      setSiblingPages(siblings);
    })();
  }, [pageId, navigate]);

  if (!page) {
    return (
      <p className="muted" role="status">
        Loading your page…
      </p>
    );
  }

  const patch = (partial: Partial<NotePage>) => {
    const updated = { ...page, ...partial, updatedAt: new Date().toISOString() };
    setPage(updated);
    setSiblingPages((list) => list.map((s) => (s.id === updated.id ? updated : s)));
  };

  const renameNotebook = async (title: string) => {
    if (!notebook) return;
    const updated = {
      ...notebook,
      title: title.trim() || notebook.title,
      updatedAt: new Date().toISOString(),
    };
    setNotebook(updated);
    await saveNotebook(updated);
  };

  const addSiblingPage = async () => {
    const now = new Date().toISOString();
    const next: NotePage = {
      id: newId(),
      notebookId: page.notebookId,
      title: `Page ${siblingPages.length + 1}`,
      textContent: '',
      strokes: [],
      background: page.background,
      createdAt: now,
      updatedAt: now,
    };
    await saveNotePage(next);
    navigate(`/notes/page/${next.id}`);
  };

  const handleDownloadPdf = async () => {
    await saveNotePage(page);
    const freshPages = await listNotePages(page.notebookId);
    const nb: Notebook = notebook ?? {
      id: page.notebookId,
      title: 'Notebook',
      createdAt: page.createdAt,
      updatedAt: page.updatedAt,
    };
    downloadNotebookPdf(nb, freshPages);
  };

  const bumpToolbar = () => setToolbarVer((n) => n + 1);

  return (
    <div className="editor-page editor-page--drawing-focus">
      <header className="editor-topbar">
        <Link to="/notes" className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          Notes
        </Link>

        <div className="segmented" role="group" aria-label="Paper style">
          {(['blank', 'lined', 'grid'] as PageBackground[]).map((bg) => (
            <button
              key={bg}
              type="button"
              className={`segmented__btn${page.background === bg ? ' segmented__btn--active' : ''}`}
              onClick={() => patch({ background: bg })}
              aria-pressed={page.background === bg}
            >
              {bg === 'blank' ? 'Blank' : bg === 'lined' ? 'Lined' : 'Grid'}
            </button>
          ))}
        </div>

        <div className="row-actions">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => void handleDownloadPdf()}
            title="Download entire notebook as PDF"
          >
            <Download size={15} aria-hidden="true" />
            <span>PDF</span>
          </button>
          <SaveStatus state={saveState} />
        </div>
      </header>

      <nav className="notebook-pages-strip notebook-pages-strip--slim" aria-label="Pages in this notebook">
        <span className="notebook-pages-strip__label">
          <BookMarked size={15} aria-hidden="true" />
          <input
            className="notebook-strip-input"
            value={notebook?.title ?? ''}
            onChange={(e) =>
              setNotebook((nb) => (nb ? { ...nb, title: e.target.value } : nb))
            }
            onBlur={(e) => void renameNotebook(e.target.value)}
            aria-label="Notebook title"
          />
        </span>
        <div className="notebook-pages-strip__tabs">
          {siblingPages.map((p) => (
            <Link
              key={p.id}
              to={`/notes/page/${p.id}`}
              className={`page-chip${p.id === page.id ? ' page-chip--active' : ''}`}
              aria-current={p.id === page.id ? 'page' : undefined}
            >
              <FileText size={13} aria-hidden="true" />
              <span>{p.title || 'Untitled'}</span>
            </Link>
          ))}
          <button
            type="button"
            className="page-chip page-chip--add"
            onClick={() => void addSiblingPage()}
          >
            <Plus size={14} aria-hidden="true" />
            <span>New page</span>
          </button>
        </div>
        <input
          className="page-title-inline"
          value={page.title}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="Page title"
          aria-label="Page title"
        />
      </nav>

      <div className="canvas-studio">
        <DrawToolbar
          key={`top-${toolbarVer}`}
          part="topbar"
          mode={mode}
          color={color}
          penWidth={penWidth}
          stickerKind={stickerKind}
          onMode={setMode}
          onColor={setColor}
          onPenWidth={setPenWidth}
          onStickerKind={setStickerKind}
          onUndo={() => {
            canvasRef.current?.undo();
            bumpToolbar();
          }}
          onRedo={() => {
            canvasRef.current?.redo();
            bumpToolbar();
          }}
          onClear={() => setConfirmClear(true)}
          canUndo={canvasRef.current?.canUndo ?? false}
          canRedo={canvasRef.current?.canRedo ?? false}
        />

        <div className="canvas-studio__body">
          <DrawToolbar
            key={`rail-${toolbarVer}`}
            part="rail"
            mode={mode}
            color={color}
            penWidth={penWidth}
            stickerKind={stickerKind}
            onMode={setMode}
            onColor={setColor}
            onPenWidth={setPenWidth}
            onStickerKind={setStickerKind}
            onUndo={() => {
              canvasRef.current?.undo();
              bumpToolbar();
            }}
            onRedo={() => {
              canvasRef.current?.redo();
              bumpToolbar();
            }}
            onClear={() => setConfirmClear(true)}
            canUndo={canvasRef.current?.canUndo ?? false}
            canRedo={canvasRef.current?.canRedo ?? false}
          />

          <DrawingCanvas
            ref={canvasRef}
            strokes={page.strokes}
            onChange={(strokes) => {
              patch({ strokes });
              bumpToolbar();
            }}
            background={page.background}
            mode={mode}
            color={color}
            penWidth={penWidth}
            stickerKind={stickerKind}
            ariaLabel={`Drawing on ${page.title}`}
          />
        </div>
      </div>

      {confirmClear ? (
        <ConfirmDialog
          title="Clear all drawings?"
          message="Your typed notes will stay safe, and you can undo right after clearing."
          confirmLabel="Clear drawings"
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => {
            canvasRef.current?.clear();
            patch({ strokes: [] });
            bumpToolbar();
            setConfirmClear(false);
          }}
        />
      ) : null}
    </div>
  );
}
