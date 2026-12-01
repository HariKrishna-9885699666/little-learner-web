import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Calculator,
  Clock,
  FileCheck2,
  Lock,
  RotateCcw,
  ShoppingBag,
  Timer,
  Trophy,
} from 'lucide-react';
import { SubjectLessonsSection } from '../../../components/SubjectLessonsSection';
import { getLearner, getUnresolvedMistakes } from '../../../db/store';
import { IMO_GRADES, IMO_SECTION_META } from '../data/imoGrade3';
import type { ImoCoreSection, ImoGrade } from '../../../types';

const SECTION_ICONS: Record<ImoCoreSection, typeof Brain> = {
  logicalReasoning: Brain,
  mathematicalReasoning: Calculator,
  everydayMathematics: ShoppingBag,
  achievers: Trophy,
};

const CORE_SECTIONS: ImoCoreSection[] = [
  'logicalReasoning',
  'mathematicalReasoning',
  'everydayMathematics',
  'achievers',
];

export function MathTopicsPage() {
  const [activeGrade, setActiveGrade] = useState<ImoGrade>(3);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [useMockTimer, setUseMockTimer] = useState(true);

  useEffect(() => {
    void getLearner().then((l) => {
      const g = (l?.grade ?? 3) as ImoGrade;
      setActiveGrade(g);
      void getUnresolvedMistakes(g).then((list) => setMistakeCount(list.length));
    });
  }, []);

  const gradeInfo = IMO_GRADES.find((g) => g.grade === activeGrade) ?? IMO_GRADES[0];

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
          <h1>Mathematics · IMO Olympiad</h1>
          <p className="muted">
            SOF Level 1 · {gradeInfo.totalQuestions} Questions · {gradeInfo.totalMarks} Marks ·{' '}
            <Clock size={14} style={{ verticalAlign: '-2px' }} aria-hidden="true" />{' '}
            {gradeInfo.durationMins} min
          </p>
        </div>
      </header>

      {!gradeInfo.implemented ? (
        <div className="empty-state" style={{ padding: '2.5rem 1.5rem' }}>
          <Lock size={30} aria-hidden="true" />
          <h2 style={{ marginTop: '0.25rem' }}>IMO {gradeInfo.label} — Coming Soon</h2>
          <p style={{ maxWidth: 460 }}>
            Papers for {gradeInfo.label} are coming soon. You can switch the active grade to Grade 3
            in Parent Settings to practice right now.
          </p>
        </div>
      ) : (
        <>
          <div className="imo-mock-card">
            <div className="imo-mock-card__left">
              <span
                className="activity-card__icon"
                style={{ background: 'var(--math-soft)', color: 'var(--math)' }}
              >
                <FileCheck2 size={24} />
              </span>
              <div>
                <span
                  className="grade-pill"
                  style={{ background: 'var(--math-soft)', color: 'var(--math)' }}
                >
                  Full Exam Paper · 35 Q · 40 Marks
                </span>
                <h2>{IMO_SECTION_META.fullMock.title}</h2>
                <p className="muted" style={{ fontSize: '0.92rem', marginTop: '0.2rem' }}>
                  {IMO_SECTION_META.fullMock.subtitle}
                </p>
                <label className="timer-opt-chip" style={{ marginTop: '0.6rem' }}>
                  <input
                    type="checkbox"
                    checked={useMockTimer}
                    onChange={(e) => setUseMockTimer(e.target.checked)}
                  />
                  <Timer size={15} aria-hidden="true" />
                  <span>60-min pausable exam timer</span>
                </label>
              </div>
            </div>
            <Link
              to={`/math/session/${activeGrade}/fullMock${useMockTimer ? '?timer=60' : ''}`}
              className="btn btn--primary btn--sm"
            >
              Start Exam <ArrowRight size={15} />
            </Link>
          </div>

          {mistakeCount > 0 ? (
            <Link to={`/math/session/${activeGrade}/mistakeReview`} className="mistake-bank-card">
              <div className="imo-mock-card__left">
                <span
                  className="activity-card__icon"
                  style={{ background: 'var(--warn-soft)', color: 'var(--warn)' }}
                >
                  <RotateCcw size={22} />
                </span>
                <div>
                  <span
                    className="grade-pill"
                    style={{ background: 'var(--warn-soft)', color: 'var(--warn)' }}
                  >
                    Mistake Bank · {mistakeCount} {mistakeCount === 1 ? 'Question' : 'Questions'}
                  </span>
                  <h2>Retry Wrong Questions</h2>
                  <p className="muted" style={{ fontSize: '0.9rem', marginTop: '0.15rem' }}>
                    Practice only the questions you missed before. Correct answers clear them out!
                  </p>
                </div>
              </div>
              <span className="btn btn--secondary btn--sm">
                Review Now <ArrowRight size={15} />
              </span>
            </Link>
          ) : null}

          <section className="section" aria-labelledby="imo-sections-heading">
            <h2 id="imo-sections-heading">Section-wise Practice Exams</h2>
            <div className="topic-grid">
              {CORE_SECTIONS.map((secId) => {
                const meta = IMO_SECTION_META[secId];
                const Icon = SECTION_ICONS[secId];
                const isAchievers = secId === 'achievers';
                return (
                  <Link
                    key={secId}
                    to={`/math/session/${activeGrade}/${secId}`}
                    className="topic-card"
                    style={{ alignItems: 'flex-start' }}
                  >
                    <span
                      className="topic-card__icon"
                      style={
                        isAchievers
                          ? { background: 'var(--warn-soft)', color: 'var(--warn)' }
                          : undefined
                      }
                      aria-hidden="true"
                    >
                      <Icon size={22} strokeWidth={2.2} />
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="topic-card__title">{meta.title}</div>
                      <div className="topic-card__desc" style={{ marginTop: '0.2rem' }}>
                        {meta.subtitle}
                      </div>
                      <div
                        className="muted"
                        style={{ fontSize: '0.78rem', fontWeight: 700, marginTop: '0.5rem' }}
                      >
                        {meta.questionCount} Questions · {meta.totalMarks} Marks ({meta.marksPerQuestion})
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}

      <SubjectLessonsSection subjectSlug="maths" subjectTitle="Mathematics" />
    </div>
  );
}
