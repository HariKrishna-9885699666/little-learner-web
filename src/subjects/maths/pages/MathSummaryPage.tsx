import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  Flag,
  Home,
  MinusCircle,
  RotateCcw,
  RotateCw,
  XCircle,
} from 'lucide-react';
import { QuestionVisualView } from '../components/QuestionVisual';
import { getDb } from '../../../db/database';
import { downloadExamSummaryPdf } from '../../../lib/exportPdf';
import { IMO_SECTION_META } from '../data/imoGrade3';
import type { MathSession } from '../../../types';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

export function MathSummaryPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [session, setSession] = useState<MathSession | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    void getDb().then((db) =>
      db.get('mathSessions', sessionId).then((s) => setSession(s ?? null)),
    );
  }, [sessionId]);

  if (!session) {
    return (
      <p className="muted" role="status">
        Loading exam results…
      </p>
    );
  }

  const sectionMeta =
    session.section && session.section in IMO_SECTION_META
      ? IMO_SECTION_META[session.section]
      : IMO_SECTION_META.logicalReasoning;

  const records = session.records ?? [];
  const totalMarks = session.totalMarks ?? session.questionCount;
  const earnedMarks = session.earnedMarks ?? session.correctCount;
  const pct = totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 100) : 0;
  const wrongCount = records.filter((r) => r.selectedIndex !== r.correctIndex).length;
  const durationSec = session.durationSec ?? 0;
  const avgSec =
    durationSec > 0 && session.questionCount > 0
      ? Math.round(durationSec / session.questionCount)
      : 0;

  return (
    <div className="page">
      {/* Score Summary Card */}
      <section
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.25rem',
          padding: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
          <span
            className="avatar-badge"
            style={{
              width: 60,
              height: 60,
              borderRadius: 18,
              background: 'var(--success-soft)',
              color: 'var(--success)',
            }}
          >
            <Award size={30} />
          </span>
          <div style={{ minWidth: 0 }}>
            <span className="grade-pill">
              IMO Grade {session.grade ?? 3} · {sectionMeta.title}
            </span>
            <h1>
              {earnedMarks} / {totalMarks} Marks ({pct}%)
            </h1>
            <p className="muted" style={{ marginTop: '0.2rem' }}>
              {session.correctCount} of {session.questionCount} questions answered correctly.
              {durationSec > 0 ? (
                <>
                  {' '}
                  · <Clock size={13} style={{ verticalAlign: '-2px' }} aria-hidden="true" />{' '}
                  {formatDuration(durationSec)} total ({formatDuration(avgSec)}/Q avg)
                </>
              ) : null}
            </p>
          </div>
        </div>

        <div className="row-actions">
          {wrongCount > 0 ? (
            <Link
              to={`/math/session/${session.grade ?? 3}/mistakeReview`}
              className="btn btn--secondary"
            >
              <RotateCcw size={16} aria-hidden="true" />
              Retry Mistakes ({wrongCount})
            </Link>
          ) : null}
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => downloadExamSummaryPdf(session, sectionMeta.title)}
          >
            <Download size={16} aria-hidden="true" />
            Download PDF
          </button>
          <Link to="/subjects/maths" className="btn btn--primary">
            <RotateCw size={16} aria-hidden="true" />
            Another Exam
          </Link>
          <Link to="/" className="btn btn--secondary">
            <Home size={16} aria-hidden="true" />
            Home
          </Link>
        </div>
      </section>

      {/* Detailed Answer Key & Explanations for Every Question */}
      <section className="section" aria-labelledby="review-heading">
        <h2 id="review-heading">Answer Key &amp; Explanations</h2>

        {records.length === 0 ? (
          <div className="empty-state">
            <p>Detailed question review is available for IMO exam sessions.</p>
          </div>
        ) : (
          <ol className="review-list">
            {records.map((rec, idx) => {
              const isCorrect = rec.selectedIndex === rec.correctIndex;
              const isSkipped = rec.selectedIndex === null;
              return (
                <li
                  key={rec.questionId}
                  className={`review-card ${
                    isCorrect
                      ? 'review-card--ok'
                      : isSkipped
                        ? 'review-card--skip'
                        : 'review-card--wrong'
                  }`}
                >
                  <div className="review-card__head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span className="grade-pill" style={{ marginBottom: 0 }}>
                        Q{idx + 1} · {rec.subtopic} · {rec.marks} {rec.marks === 1 ? 'mark' : 'marks'}
                      </span>
                      {typeof rec.timeSpentSec === 'number' && rec.timeSpentSec > 0 ? (
                        <span className="review-time-chip">
                          <Clock size={12} aria-hidden="true" />
                          {formatDuration(rec.timeSpentSec)}
                        </span>
                      ) : null}
                      {rec.flagged ? (
                        <span className="review-flag-chip">
                          <Flag size={11} aria-hidden="true" />
                          Flagged
                        </span>
                      ) : null}
                    </div>
                    <span
                      className={`review-status ${
                        isCorrect
                          ? 'review-status--ok'
                          : isSkipped
                            ? 'review-status--skip'
                            : 'review-status--wrong'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 size={16} aria-hidden="true" /> Correct
                        </>
                      ) : isSkipped ? (
                        <>
                          <MinusCircle size={16} aria-hidden="true" /> Not answered
                        </>
                      ) : (
                        <>
                          <XCircle size={16} aria-hidden="true" /> Incorrect
                        </>
                      )}
                    </span>
                  </div>

                  <p className="review-card__prompt">{rec.prompt}</p>
                  <QuestionVisualView visual={rec.visual} />

                  <div className="review-answers">
                    {!isCorrect ? (
                      <div className="review-ans review-ans--yours">
                        <strong>Your answer:</strong>{' '}
                        {isSkipped
                          ? 'Not answered'
                          : `(${OPTION_LETTERS[rec.selectedIndex!]}) ${rec.options[rec.selectedIndex!]}`}
                      </div>
                    ) : null}
                    <div className="review-ans review-ans--correct">
                      <strong>Correct answer:</strong> ({OPTION_LETTERS[rec.correctIndex]}){' '}
                      {rec.options[rec.correctIndex]}
                    </div>
                  </div>

                  <div className="review-explanation">
                    <strong>Explanation:</strong> {rec.explanation}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
