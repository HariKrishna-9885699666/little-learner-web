import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookMarked, Download, Plus, Trash2 } from 'lucide-react';
import { newId } from '../lib/ids';
import { downloadNotebookPdf } from '../lib/exportPdf';
import {
  deleteNotebook as deleteNotebookFull,
  listNotebooks,
  listNotePages,
  saveNotebook,
  saveNotePage,
} from '../db/store';
import type { Notebook, NotePage } from '../types';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface NotebookWithPages {
  notebook: Notebook;
  pages: NotePage[];
}

export function NotesListPage() {
  const [items, setItems] = useState<NotebookWithPages[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const navigate = useNavigate();

  const load = useCallback(async () => {
    const notebooks = await listNotebooks();
    const withPages = await Promise.all(
      notebooks.map(async (notebook) => ({
        notebook,
        pages: await listNotePages(notebook.id),
      })),
    );
    setItems(withPages);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const createNotebook = async () => {
    const now = new Date().toISOString();
    const nb: Notebook = {
      id: newId(),
      title: `Notebook ${items.length + 1}`,
      createdAt: now,
      updatedAt: now,
    };
    await saveNotebook(nb);
    const page: NotePage = {
      id: newId(),
      notebookId: nb.id,
      title: 'Page 1',
      textContent: '',
      strokes: [],
      background: 'lined',
      createdAt: now,
      updatedAt: now,
    };
    await saveNotePage(page);
    navigate(`/notes/page/${page.id}`);
  };

  const openNotebook = async (notebook: Notebook, pages: NotePage[]) => {
    if (pages.length > 0) {
      navigate(`/notes/page/${pages[0].id}`);
      return;
    }
    const now = new Date().toISOString();
    const page: NotePage = {
      id: newId(),
      notebookId: notebook.id,
      title: 'Page 1',
      textContent: '',
      strokes: [],
      background: 'lined',
      createdAt: now,
      updatedAt: now,
    };
    await saveNotePage(page);
    navigate(`/notes/page/${page.id}`);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await deleteNotebookFull(deleteId);
    setDeleteId(null);
    void load();
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Notes</h1>
          <p className="muted">Tap a notebook to open it, or download all pages as PDF.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => void createNotebook()}>
          <Plus size={18} aria-hidden="true" />
          New notebook
        </button>
      </header>

      {items.length === 0 ? (
        <div className="empty-state">
          <BookMarked size={28} aria-hidden="true" />
          <p>No notebooks yet. Create one to start writing and drawing.</p>
        </div>
      ) : (
        <ul className="recent-list">
          {items.map(({ notebook, pages }) => (
            <li key={notebook.id} className="recent-item">
              <button
                type="button"
                className="notebook-open-btn"
                onClick={() => void openNotebook(notebook, pages)}
              >
                <span className="recent-item__badge recent-item__badge--note" aria-hidden="true">
                  <BookMarked size={19} />
                </span>
                <span className="recent-item__body">
                  <span className="recent-item__title" style={{ display: 'block' }}>
                    {notebook.title}
                  </span>
                  <span className="recent-item__meta" style={{ display: 'block' }}>
                    {pages.length} {pages.length === 1 ? 'page' : 'pages'} · Updated{' '}
                    {new Date(notebook.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </span>
              </button>

              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => downloadNotebookPdf(notebook, pages)}
                  aria-label={`Download ${notebook.title} as PDF`}
                  title="Download PDF"
                >
                  <Download size={15} aria-hidden="true" />
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  className="btn btn--danger-ghost btn--icon"
                  onClick={() => setDeleteId(notebook.id)}
                  aria-label={`Delete ${notebook.title}`}
                  title="Delete notebook"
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
          title="Delete this notebook?"
          message="All pages inside this notebook will be permanently removed."
          confirmLabel="Delete notebook"
          onCancel={() => setDeleteId(null)}
          onConfirm={() => void confirmDelete()}
        />
      ) : null}
    </div>
  );
}
