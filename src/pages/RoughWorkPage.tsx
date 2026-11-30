import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, PenTool, Plus, Trash2 } from 'lucide-react';
import type { CanvasMode } from '../components/DrawingCanvas';
import { DrawingCanvas, type DrawingCanvasHandle } from '../components/DrawingCanvas';
import { DrawToolbar } from '../components/DrawToolbar';
import { SaveStatus } from '../components/SaveStatus';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAutosave } from '../hooks/useAutosave';
import {
  deleteRoughWork,
  getRoughWork,
  listRoughWork,
  saveRoughWork,
  setLastOpened,
} from '../db/store';
import { downloadRoughWorkPdf } from '../lib/exportPdf';
import { newId } from '../lib/ids';
import type { MathStickerKind, PageBackground, RoughWorkPage } from '../types';

export function RoughWorkListPage() {
  const navigate = useNavigate();
  const [pages, setPages] = useState<RoughWorkPage[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = useCallback(() => {
    void listRoughWork().then(setPages);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const newPage = async () => {
    const now = new Date().toISOString();
    const page: RoughWorkPage = {
      id: newId(),
      title: `Rough work ${pages.length + 1}`,
      strokes: [],
      background: 'grid',
      createdAt: now,
      updatedAt: now,
    };
    await saveRoughWork(page);
    navigate(`/rough/${page.id}`);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await deleteRoughWork(deleteId);
    setDeleteId(null);
    load();
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Rough Work</h1>
          <p className="muted">Blank, lined, or grid pages for thinking and sketching.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => void newPage()}>
          <Plus size={18} aria-hidden="true" />
          New canvas
        </button>
      </header>

      {pages.length === 0 ? (
        <div className="empty-state">
          <PenTool size={28} aria-hidden="true" />
          <p>No rough-work pages yet. Tap New canvas to start drawing.</p>
        </div>
      ) : (
        <ul className="recent-list">
          {pages.map((p) => (
            <li key={p.id} className="recent-item">
              <Link
                to={`/rough/${p.id}`}
                className="notebook-open-btn"
                style={{ textDecoration: 'none' }}
              >
                <span className="recent-item__badge recent-item__badge--rough">
                  <PenTool size={18} />
                </span>
                <span className="recent-item__body">
                  <span className="recent-item__title" style={{ display: 'block' }}>
                    {p.title}
                  </span>
                  <span className="recent-item__meta" style={{ display: 'block' }}>
                    {p.strokes.length} stroke{p.strokes.length === 1 ? '' : 's'} · {p.background} ·{' '}
                    {new Date(p.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </span>
              </Link>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => downloadRoughWorkPdf(p)}
                  aria-label={`Download ${p.title} as PDF`}
                  title="Download PDF"
                >
                  <Download size={15} aria-hidden="true" />
                  PDF
                </button>
                <button
                  type="button"
                  className="btn btn--danger-ghost btn--icon"
                  onClick={() => setDeleteId(p.id)}
                  aria-label={`Delete ${p.title}`}
                  title="Delete rough work"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {deleteId ? (
        <ConfirmDialog
          title="Delete this rough-work page?"
          message="This canvas and its drawings will be permanently removed."
          confirmLabel="Delete page"
          onCancel={() => setDeleteId(null)}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </div>
  );
}

export function RoughWorkEditorPage() {
  const { pageId } = useParams<{ pageId: string }>();
  const navigate = useNavigate();
  const canvasRef = useRef<DrawingCanvasHandle>(null);
  const [page, setPage] = useState<RoughWorkPage | null>(null);
  const [mode, setMode] = useState<CanvasMode>('draw');
  const [color, setColor] = useState('#1e2433');
  const [penWidth, setPenWidth] = useState(4);
  const [stickerKind, setStickerKind] = useState<MathStickerKind>('ruler');
  const [confirmClear, setConfirmClear] = useState(false);
  const [toolbarVer, setToolbarVer] = useState(0);

  const persist = useCallback(async (p: RoughWorkPage | null) => {
    if (p) await saveRoughWork(p);
  }, []);

  const saveState = useAutosave(page, persist);

  const creatingRef = useRef(false);

  useEffect(() => {
    if (!pageId || pageId === 'new') {
      if (creatingRef.current) return;
      creatingRef.current = true;
      void (async () => {
        const now = new Date().toISOString();
        const p: RoughWorkPage = {
          id: newId(),
          title: 'Rough work',
          strokes: [],
          background: 'grid',
          createdAt: now,
          updatedAt: now,
        };
        await saveRoughWork(p);
        setPage(p);
        void setLastOpened('rough', p.id);
        navigate(`/rough/${p.id}`, { replace: true });
      })();
      return;
    }
    creatingRef.current = false;
    void getRoughWork(pageId).then((p) => {
      if (!p) {
        navigate('/rough');
        return;
      }
      setPage(p);
      void setLastOpened('rough', p.id);
    });
  }, [pageId, navigate]);

  if (!page) {
    return (
      <p className="muted" role="status">
        Loading canvas…
      </p>
    );
  }

  const patch = (partial: Partial<RoughWorkPage>) => {
    setPage({ ...page, ...partial, updatedAt: new Date().toISOString() });
  };

  const bumpToolbar = () => setToolbarVer((n) => n + 1);

  return (
    <div className="editor-page editor-page--drawing-focus">
      <header className="editor-topbar">
        <div className="row-actions" style={{ gap: '0.5rem', flex: 1, minWidth: 0 }}>
          <Link to="/rough" className="btn btn--ghost btn--sm">
            <ArrowLeft size={17} aria-hidden="true" />
            Rough
          </Link>
          <input
            className="page-title-inline"
            style={{ marginLeft: 0, maxWidth: 220 }}
            value={page.title}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="Untitled rough work"
            aria-label="Page title"
          />
        </div>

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
            onClick={() => downloadRoughWorkPdf(page)}
            title="Download Rough Work as PDF"
          >
            <Download size={15} aria-hidden="true" />
            PDF
          </button>
          <SaveStatus state={saveState} />
        </div>
      </header>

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
            ariaLabel={`Rough work: ${page.title}`}
          />
        </div>
      </div>

      {confirmClear ? (
        <ConfirmDialog
          title="Clear this page?"
          message="Your strokes will disappear. Undo works right after clearing."
          confirmLabel="Clear page"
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
