import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarCheck } from 'lucide-react';
import { SubjectLessonsSection } from '../../../components/SubjectLessonsSection';

export function EnglishSubjectPage() {
  return (
    <div className="page">
      <header className="editor-topbar">
        <Link to="/subjects" className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          Subjects
        </Link>
      </header>

      <header className="page-header">
        <div>
          <h1>English</h1>
          <p className="muted">Reading comprehension, grammar, vocabulary & writing.</p>
        </div>
      </header>

      <div className="topic-grid">
        <Link
          to="/subjects/english/spell-bee"
          className="topic-card"
          style={{ alignItems: 'flex-start' }}
        >
          <span
            className="topic-card__icon"
            style={{ background: 'var(--notes-soft)', color: 'var(--notes)' }}
            aria-hidden="true"
          >
            <CalendarCheck size={22} strokeWidth={2.2} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="topic-card__title">Spell Bee</div>
            <div className="topic-card__desc" style={{ marginTop: '0.2rem' }}>
              Month-wise spelling bees with unscramble, blanks, synonyms & crossword.
            </div>
            <span
              className="activity-card__cta"
              style={{ color: 'var(--notes)', marginTop: '0.5rem', display: 'inline-flex' }}
            >
              Open Spell Bee <ArrowRight size={15} />
            </span>
          </div>
        </Link>
      </div>

      <SubjectLessonsSection subjectSlug="english" subjectTitle="English" />
    </div>
  );
}