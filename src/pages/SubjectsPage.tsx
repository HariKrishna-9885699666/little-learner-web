import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  Languages,
  Plus,
  Settings,
  X,
} from 'lucide-react';
import { SettingsModal } from '../components/SettingsModal';
import { createCustomSubject, listAllSubjects, type SubjectRecord } from '../db/lessonDb';
import { getSubject, type SubjectId } from '../subjects/registry';

const SUBJECT_ICON: Record<SubjectId, typeof Calculator> = {
  maths: Calculator,
  inquiry: Compass,
  english: BookOpen,
  hindi: Languages,
  telugu: Languages,
};

export function SubjectsPage() {
  const [subjects, setSubjects] = useState<SubjectRecord[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newSubjectOpen, setNewSubjectOpen] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const loadSubjects = useCallback(async () => {
    const rows = await listAllSubjects();
    setSubjects(rows);
  }, []);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void listAllSubjects().then((rows) => {
        if (active) setSubjects(rows);
      });
    };
    refresh();
    window.addEventListener('ll-learner-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('ll-learner-updated', refresh);
    };
  }, []);

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    if (!newSubjectName.trim()) {
      setCreateError('Please enter a subject name.');
      return;
    }
    try {
      await createCustomSubject(newSubjectName);
      setNewSubjectName('');
      setNewSubjectOpen(false);
      await loadSubjects();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Could not create subject.');
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Subjects</h1>
          <p className="muted">
            Practice exams, explore concepts, or import scanned textbook lessons in any subject.
          </p>
        </div>
        <div className="row-actions">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => setNewSubjectOpen(true)}
          >
            <Plus size={16} aria-hidden="true" />
            <span>New Subject</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={() => setSettingsOpen(true)}
            aria-label="Lesson Importer API Settings"
            title="Lesson Importer API Settings"
          >
            <Settings size={18} />
          </button>
        </div>
      </header>

      <div className="topic-grid">
        {subjects.map((sub) => {
          const meta = getSubject(sub.slug);
          const Icon = meta ? SUBJECT_ICON[meta.id] : BookOpen;
          const accent = meta?.accent ?? 'var(--primary)';
          const softBg = meta?.softBg ?? 'var(--notes-soft)';
          const title = meta?.title ?? sub.name;
          const desc =
            meta?.description ??
            'Digitized textbook lessons with interactive reading, math, and diagrams.';

          return (
            <Link
              key={sub.slug}
              to={`/subjects/${sub.slug}`}
              className="topic-card"
              style={{ alignItems: 'flex-start', flexDirection: 'column', gap: '0.85rem' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span
                  className="topic-card__icon"
                  style={{ background: softBg, color: accent }}
                  aria-hidden="true"
                >
                  <Icon size={22} strokeWidth={2.2} />
                </span>
                <span className="grade-tab__badge grade-tab__badge--live">
                  Active
                </span>
              </div>

              <div>
                <div className="topic-card__title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span>{title}</span>
                  {meta?.nativeLabel ? (
                    <span className="muted" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      · {meta.nativeLabel}
                    </span>
                  ) : null}
                </div>
                <p className="topic-card__desc" style={{ marginTop: '0.25rem' }}>
                  {desc}
                </p>
              </div>

              <span className="activity-card__cta" style={{ color: accent }}>
                Open {title} <ArrowRight size={15} />
              </span>
            </Link>
          );
        })}
      </div>

      {settingsOpen ? <SettingsModal onClose={() => setSettingsOpen(false)} /> : null}

      {newSubjectOpen
        ? createPortal(
            <div className="modal-backdrop" role="presentation" onClick={() => setNewSubjectOpen(false)}>
              <div
                className="modal"
                role="dialog"
                aria-labelledby="new-subject-title"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h2 id="new-subject-title" style={{ margin: 0 }}>
                    New Subject
                  </h2>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon"
                    onClick={() => setNewSubjectOpen(false)}
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>
                <p className="muted">
                  Create a custom subject folder for scanned textbook chapters (e.g., Social Studies, Computer Science).
                </p>
                <form onSubmit={(e) => void handleCreateSubject(e)} className="field">
                  <label htmlFor="new-subject-name">Subject Name</label>
                  <input
                    id="new-subject-name"
                    className="input"
                    type="text"
                    value={newSubjectName}
                    onChange={(e) => {
                      setNewSubjectName(e.target.value);
                      setCreateError(null);
                    }}
                    placeholder="e.g. Social Studies"
                    autoFocus
                    maxLength={48}
                  />
                  {createError ? (
                    <p className="form-error" role="alert">
                      {createError}
                    </p>
                  ) : null}
                  <div className="form-actions">
                    <button
                      type="button"
                      className="btn btn--secondary"
                      onClick={() => setNewSubjectOpen(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn--primary">
                      Create Subject
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

