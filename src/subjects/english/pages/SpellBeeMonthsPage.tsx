import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarCheck, Lock } from 'lucide-react';
import { getLearner } from '../../../db/store';
import type { ImoGrade } from '../../../types';

export function SpellBeeMonthsPage() {
  const [activeGrade, setActiveGrade] = useState<ImoGrade>(3);

  useEffect(() => {
    void getLearner().then((l) => {
      if (l?.grade) setActiveGrade(l.grade);
    });
  }, []);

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
          <h1>Spell Bee · Grade {activeGrade}</h1>
          <p className="muted">Month-wise spelling bee practice papers for Grade {activeGrade}.</p>
        </div>
      </header>

      {activeGrade !== 3 ? (
        <div className="empty-state" style={{ padding: '2.5rem 1.5rem' }}>
          <Lock size={30} aria-hidden="true" />
          <h2 style={{ marginTop: '0.25rem' }}>Spell Bee Grade {activeGrade} — Coming Soon</h2>
          <p style={{ maxWidth: 460 }}>
            Spelling Bee papers for Grade {activeGrade} are coming soon. Switch the active grade to
            Grade 3 in Parent Settings to practice Grade 3 papers right now.
          </p>
        </div>
      ) : (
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
                Grade 3 Term 2 complete assessment · Set A &amp; Set B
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
      )}
    </div>
  );
}
