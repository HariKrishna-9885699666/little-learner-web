import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarCheck } from 'lucide-react';

export function SpellBeeMonthsPage() {
  return (
    <div className="page">
      <header className="editor-topbar">
        <Link to="/subjects/english" className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          English
        </Link>
      </header>

      <header className="page-header">
        <div>
          <h1>Spell Bee</h1>
          <p className="muted">Month-wise spelling bee practice papers.</p>
        </div>
      </header>

      <div className="topic-grid">
        <Link
          to="/subjects/english/spell-bee/november"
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
            <div className="topic-card__title">November 2026</div>
            <div className="topic-card__desc" style={{ marginTop: '0.2rem' }}>
              Term 2 complete assessment · Set A & Set B
            </div>
            <span
              className="activity-card__cta"
              style={{ color: 'var(--notes)', marginTop: '0.5rem', display: 'inline-flex' }}
            >
              View Sets <ArrowRight size={15} />
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}