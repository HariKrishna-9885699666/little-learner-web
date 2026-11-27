import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  NotebookPen,
  PenTool,
  Sparkles,
} from 'lucide-react';
import { getLastOpened, getRecentItems } from '../db/store';
import type { RecentItem } from '../types';

export function HomePage() {
  const [recent, setRecent] = useState<RecentItem[]>([]);
  const [continuePath, setContinuePath] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      setRecent(await getRecentItems(6));
      const last = await getLastOpened();
      if (last?.type === 'note') setContinuePath(`/notes/page/${last.id}`);
      else if (last?.type === 'rough') setContinuePath(`/rough/${last.id}`);
    })();
  }, []);

  return (
    <div className="page">
      {continuePath ? (
        <Link to={continuePath} className="continue-banner">
          <div>
            <div className="continue-banner__eyebrow">Continue</div>
            <div className="continue-banner__title">Pick up right where you left off</div>
          </div>
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      ) : null}

      <section className="section" aria-label="Main activities">
        <div className="activity-grid">
          <Link to="/subjects" className="activity-card activity-card--math">
            <span className="activity-card__icon" aria-hidden="true">
              <Award size={24} strokeWidth={2.1} />
            </span>
            <div>
              <div className="activity-card__title">Subjects</div>
              <p className="activity-card__desc">
                Maths (IMO Olympiad), Inquiry, English, Hindi &amp; Telugu.
              </p>
            </div>
            <span className="activity-card__cta">
              Explore subjects <ArrowRight size={15} />
            </span>
          </Link>

          <Link to="/notes" className="activity-card activity-card--notes">
            <span className="activity-card__icon" aria-hidden="true">
              <NotebookPen size={24} strokeWidth={2.1} />
            </span>
            <div>
              <div className="activity-card__title">Notes</div>
              <p className="activity-card__desc">Draw formulas, tricks, and export notebooks as PDF.</p>
            </div>
            <span className="activity-card__cta">
              Open notebooks <ArrowRight size={15} />
            </span>
          </Link>

          <Link to="/rough/new" className="activity-card activity-card--rough">
            <span className="activity-card__icon" aria-hidden="true">
              <PenTool size={24} strokeWidth={2.1} />
            </span>
            <div>
              <div className="activity-card__title">Rough Work</div>
              <p className="activity-card__desc">Open a fresh grid canvas to solve Olympiad problems.</p>
            </div>
            <span className="activity-card__cta">
              New canvas <ArrowRight size={15} />
            </span>
          </Link>
        </div>
      </section>

      <section className="section" aria-labelledby="recent-heading">
        <div className="section-head">
          <h2 id="recent-heading">Recent work</h2>
          {recent.length > 0 ? (
            <Link to="/work" className="btn btn--ghost btn--sm">
              See all
            </Link>
          ) : null}
        </div>
        {recent.length === 0 ? (
          <div className="empty-state">
            <Sparkles size={24} aria-hidden="true" />
            <p>Your completed IMO exams, notebooks, and rough work will appear here.</p>
          </div>
        ) : (
          <ul className="recent-list">
            {recent.map((item) => (
              <li key={`${item.type}-${item.id}`}>
                <Link to={item.path} className="recent-item">
                  <span className={`recent-item__badge recent-item__badge--${item.type}`}>
                    {item.type === 'note' ? (
                      <NotebookPen size={18} />
                    ) : item.type === 'rough' ? (
                      <PenTool size={18} />
                    ) : (
                      <Award size={18} />
                    )}
                  </span>
                  <div className="recent-item__body">
                    <div className="recent-item__title">{item.title}</div>
                    <div className="recent-item__meta">
                      {item.type === 'note'
                        ? 'Note'
                        : item.type === 'rough'
                          ? 'Rough work'
                          : 'IMO Exam'}
                    </div>
                  </div>
                  <time className="recent-item__meta" dateTime={item.updatedAt}>
                    {formatDate(item.updatedAt)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}
