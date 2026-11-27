import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  Languages,
  Lock,
  NotebookPen,
  PenTool,
} from 'lucide-react';
import { getSubject, SUBJECTS, type SubjectId } from '../subjects/registry';

const SUBJECT_ICON: Record<SubjectId, typeof Calculator> = {
  maths: Calculator,
  inquiry: Compass,
  english: BookOpen,
  hindi: Languages,
  telugu: Languages,
};

export function SubjectsPage() {
  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Subjects</h1>
          <p className="muted">Choose a subject to practice exams, concepts, and activities.</p>
        </div>
      </header>

      <div className="topic-grid">
        {SUBJECTS.map((sub) => {
          const Icon = SUBJECT_ICON[sub.id];
          return (
            <Link
              key={sub.id}
              to={`/subjects/${sub.id}`}
              className="topic-card"
              style={{ alignItems: 'flex-start', flexDirection: 'column', gap: '0.85rem' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span
                  className="topic-card__icon"
                  style={{ background: sub.softBg, color: sub.accent }}
                  aria-hidden="true"
                >
                  <Icon size={22} strokeWidth={2.2} />
                </span>
                <span className={`grade-tab__badge${sub.ready ? ' grade-tab__badge--live' : ''}`}>
                  {sub.ready ? 'Active' : 'Coming soon'}
                </span>
              </div>

              <div>
                <div className="topic-card__title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <span>{sub.title}</span>
                  {sub.nativeLabel ? (
                    <span className="muted" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      · {sub.nativeLabel}
                    </span>
                  ) : null}
                </div>
                <p className="topic-card__desc" style={{ marginTop: '0.25rem' }}>
                  {sub.description}
                </p>
              </div>

              <span className="activity-card__cta" style={{ color: sub.ready ? sub.accent : 'var(--text-subtle)' }}>
                {sub.ready ? (
                  <>
                    Open {sub.title} <ArrowRight size={15} />
                  </>
                ) : (
                  <>Preview section</>
                )}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function SubjectPlaceholderPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const subject = getSubject(subjectId);

  if (!subject) {
    return (
      <div className="empty-state">
        <p>Subject not found.</p>
        <Link to="/subjects" className="btn btn--primary">
          Back to Subjects
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="editor-topbar">
        <Link to="/subjects" className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          Subjects
        </Link>
      </header>

      <div className="card section" style={{ alignItems: 'flex-start', padding: '1.75rem' }}>
        <span className="grade-tab__badge">Coming soon</span>
        <h1>
          {subject.title}
          {subject.nativeLabel ? ` (${subject.nativeLabel})` : ''}
        </h1>
        <p className="lead">{subject.description}</p>

        <div className="section" style={{ width: '100%', marginTop: '0.5rem' }}>
          <h2 style={{ fontSize: '0.98rem' }}>Planned sections</h2>
          <ul className="notebook-page-list">
            {subject.plannedModules.map((mod) => (
              <li key={mod} className="notebook-page-row">
                <Lock size={15} color="var(--text-subtle)" aria-hidden="true" />
                <span>{mod}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="row-actions" style={{ marginTop: '0.5rem', flexWrap: 'wrap' }}>
          <Link to="/notes" className="btn btn--secondary btn--sm">
            <NotebookPen size={16} aria-hidden="true" />
            Take {subject.title} Notes
          </Link>
          <Link to="/rough/new" className="btn btn--secondary btn--sm">
            <PenTool size={16} aria-hidden="true" />
            Open Rough Work
          </Link>
          <Link to="/subjects/maths" className="btn btn--primary btn--sm">
            Go to Mathematics
          </Link>
        </div>
      </div>
    </div>
  );
}
