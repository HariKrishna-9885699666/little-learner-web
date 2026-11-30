import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  BookMarked,
  FileText,
  FolderOpen,
  PenTool,
} from 'lucide-react';
import { getDb } from '../db/database';
import { listAllNotePages, listNotebooks, listRoughWork } from '../db/store';
import type { Notebook, NotePage, RoughWorkPage } from '../types';

interface NotebookGroup {
  notebookId: string;
  title: string;
  updatedAt: string;
  pages: NotePage[];
}

export function MyWorkPage() {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [notePages, setNotePages] = useState<NotePage[]>([]);
  const [roughPages, setRoughPages] = useState<RoughWorkPage[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [filter, setFilter] = useState<'all' | 'note' | 'rough'>('all');

  const load = async () => {
    const [nbs, pages, rough] = await Promise.all([
      listNotebooks(true),
      listAllNotePages(),
      listRoughWork(true),
    ]);
    setNotebooks(nbs);
    setNotePages(pages);
    setRoughPages(rough);
  };

  useEffect(() => {
    void load();
  }, []);

  const filteredNotePages = notePages
    .filter((p) => (showArchived ? !!p.archivedAt : !p.archivedAt))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const notebookMap = new Map(notebooks.map((n) => [n.id, n]));
  const groupedMap = new Map<string, NotebookGroup>();
  for (const page of filteredNotePages) {
    const nb = notebookMap.get(page.notebookId);
    const key = nb ? nb.id : 'unassigned';
    const existing = groupedMap.get(key);
    if (existing) {
      existing.pages.push(page);
      if (page.updatedAt > existing.updatedAt) existing.updatedAt = page.updatedAt;
    } else {
      groupedMap.set(key, {
        notebookId: key,
        title: nb ? nb.title : 'Other Notes',
        updatedAt: page.updatedAt,
        pages: [page],
      });
    }
  }
  const notebookGroups = Array.from(groupedMap.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );

  const visibleRough = roughPages
    .filter((p) => (showArchived ? !!p.archivedAt : !p.archivedAt))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const toggleArchiveNote = async (page: NotePage) => {
    const db = await getDb();
    await db.put('notePages', {
      ...page,
      archivedAt: page.archivedAt ? undefined : new Date().toISOString(),
    });
    await load();
  };

  const toggleArchiveRough = async (page: RoughWorkPage) => {
    const db = await getDb();
    await db.put('roughWork', {
      ...page,
      archivedAt: page.archivedAt ? undefined : new Date().toISOString(),
    });
    await load();
  };

  const showNotes = filter === 'all' || filter === 'note';
  const showRough = filter === 'all' || filter === 'rough';
  const nothingVisible =
    (!showNotes || notebookGroups.length === 0) && (!showRough || visibleRough.length === 0);

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>My Work</h1>
          <p className="muted">Notebooks organized by folder, plus your rough-work pages.</p>
        </div>

        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => setShowArchived((v) => !v)}
        >
          <Archive size={16} aria-hidden="true" />
          {showArchived ? 'Show active' : 'View archive'}
        </button>
      </header>

      <div>
        <div className="segmented" role="group" aria-label="Filter by type">
          {(
            [
              ['all', 'All'],
              ['note', 'Notebooks'],
              ['rough', 'Rough work'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`segmented__btn${filter === val ? ' segmented__btn--active' : ''}`}
              onClick={() => setFilter(val)}
              aria-pressed={filter === val}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {nothingVisible ? (
        <div className="empty-state">
          <FolderOpen size={28} aria-hidden="true" />
          <p>{showArchived ? 'No archived items.' : 'No saved work matches this filter yet.'}</p>
        </div>
      ) : null}

      {showNotes && notebookGroups.length > 0 ? (
        <section className="section" aria-labelledby="work-notebooks-heading">
          <h2 id="work-notebooks-heading">Notebooks</h2>
          <div className="notebook-grid">
            {notebookGroups.map((group) => (
              <article key={group.notebookId} className="notebook-card">
                <div className="notebook-card__head">
                  <div className="notebook-card__title">
                    <BookMarked size={19} color="var(--notes)" aria-hidden="true" />
                    <span>{group.title}</span>
                  </div>
                  <span className="grade-pill" style={{ marginBottom: 0 }}>
                    {group.pages.length} {group.pages.length === 1 ? 'page' : 'pages'}
                  </span>
                </div>

                <ul className="notebook-page-list">
                  {group.pages.map((p) => (
                    <li key={p.id} className="notebook-page-row notebook-page-row--split">
                      <Link to={`/notes/page/${p.id}`} className="notebook-page-row__link">
                        <FileText size={16} color="var(--notes)" aria-hidden="true" />
                        <span className="notebook-page-row__title">{p.title}</span>
                        <time className="recent-item__meta" dateTime={p.updatedAt}>
                          {new Date(p.updatedAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </time>
                      </Link>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => void toggleArchiveNote(p)}
                        aria-label={p.archivedAt ? `Restore ${p.title}` : `Archive ${p.title}`}
                      >
                        {p.archivedAt ? <ArchiveRestore size={15} /> : <Archive size={15} />}
                      </button>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {showRough && visibleRough.length > 0 ? (
        <section className="section" aria-labelledby="work-rough-heading">
          <h2 id="work-rough-heading">Rough Work</h2>
          <ul className="recent-list">
            {visibleRough.map((p) => (
              <li key={p.id} className="recent-item">
                <span className="recent-item__badge recent-item__badge--rough">
                  <PenTool size={18} />
                </span>
                <Link to={`/rough/${p.id}`} className="recent-item__body" style={{ color: 'inherit' }}>
                  <div className="recent-item__title">{p.title}</div>
                  <div className="recent-item__meta">
                    {new Date(p.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </Link>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => void toggleArchiveRough(p)}
                >
                  {p.archivedAt ? (
                    <>
                      <ArchiveRestore size={15} aria-hidden="true" /> Restore
                    </>
                  ) : (
                    <>
                      <Archive size={15} aria-hidden="true" /> Archive
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
