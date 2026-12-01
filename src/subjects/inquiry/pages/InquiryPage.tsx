import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  CheckCircle2,
  CloudRain,
  Compass,
  Fish,
  Globe,
  Layers,
  Leaf,
  Lightbulb,
  Lock,
  MapPin,
  Monitor,
  RotateCcw,
  Ruler,
  Snowflake,
  UserRound,
  Wind,
  Zap,
} from 'lucide-react';
import { InteractiveGeoMap } from '../components/InteractiveGeoMap';
import { ScienceDiagram } from '../components/ScienceDiagram';
import { SubjectLessonsSection } from '../../../components/SubjectLessonsSection';
import { getLearner } from '../../../db/store';
import { stopSpeech } from '../../../lib/speech';
import {
  getScienceTopic,
  SCIENCE_TOPICS,
  type ScienceTopicId,
} from '../data/inquiryTopics';
import type { ImoGrade } from '../../../types';

const TOPIC_ICON: Record<ScienceTopicId, typeof Leaf> = {
  plants: Leaf,
  animals: Fish,
  'human-body': UserRound,
  matter: Atom,
  'earth-space': Globe,
  measurement: Ruler,
  'water-cycle': CloudRain,
  'force-energy': Zap,
  'earth-layers': Layers,
  atmosphere: Wind,
  'india-capitals': MapPin,
  'world-capitals': Compass,
  'computer-parts': Monitor,
  'how-ac-works': Snowflake,
};

export function InquiryTopicsPage() {
  const [activeGrade, setActiveGrade] = useState<ImoGrade>(3);

  useEffect(() => {
    const sync = () => {
      void getLearner().then((l) => {
        if (l?.grade) setActiveGrade(l.grade);
      });
    };
    sync();
    window.addEventListener('ll-learner-updated', sync);
    return () => window.removeEventListener('ll-learner-updated', sync);
  }, []);

  return (
    <div className="page">
      <header className="editor-topbar">
        <Link to="/subjects" className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          Subjects
        </Link>
        <span className="muted" style={{ fontSize: '0.85rem', fontWeight: 700 }}>
          Grade {activeGrade}
        </span>
      </header>

      <header className="page-header">
        <div>
          <h1>Inquiry · Science</h1>
          <p className="muted">
            Interactive labelled diagrams, key concepts, and quick quizzes across {SCIENCE_TOPICS.length} science topics.
          </p>
        </div>
      </header>

      {activeGrade !== 3 ? (
        <div className="empty-state" style={{ padding: '2.5rem 1.5rem' }}>
          <Lock size={30} aria-hidden="true" />
          <h2 style={{ marginTop: '0.25rem' }}>Grade {activeGrade} Science — Coming Soon</h2>
          <p style={{ maxWidth: 460 }}>
            Inquiry Science topics for Grade {activeGrade} are being prepared. Switch to Grade 3 in{' '}
            <Link to="/parent" style={{ color: 'var(--math)', fontWeight: 700 }}>
              Parent Settings
            </Link>{' '}
            to explore Plants, Animals, Human Body, Matter, and Earth &amp; Space.
          </p>
        </div>
      ) : (
        <div className="topic-grid">
          {SCIENCE_TOPICS.map((topic) => {
            const Icon = TOPIC_ICON[topic.id];
            return (
              <Link
                key={topic.id}
                to={`/subjects/inquiry/${topic.id}`}
                className="topic-card"
                style={{ alignItems: 'flex-start', flexDirection: 'column', gap: '0.85rem' }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                  }}
                >
                  <span
                    className="topic-card__icon"
                    style={{ background: topic.softBg, color: topic.accent }}
                    aria-hidden="true"
                  >
                    <Icon size={22} strokeWidth={2.2} />
                  </span>
                  <span className="grade-tab__badge grade-tab__badge--live">
                    {topic.id === 'india-capitals'
                      ? '28 States + UTs'
                      : topic.id === 'world-capitals'
                        ? '100+ Countries'
                        : `${topic.callouts.length} Labels`}{' '}
                    · {topic.questions.length} Qs
                  </span>
                </div>

                <div>
                  <div className="topic-card__title">{topic.title}</div>
                  <p className="topic-card__desc" style={{ marginTop: '0.25rem' }}>
                    {topic.shortDesc}
                  </p>
                </div>

                <span className="activity-card__cta" style={{ color: topic.accent }}>
                  Explore {topic.title} <ArrowRight size={15} />
                </span>
              </Link>
            );
          })}
        </div>
      )}

      <SubjectLessonsSection subjectSlug="inquiry" subjectTitle="Inquiry" />
    </div>
  );
}

export function InquiryTopicDetailPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const topic = getScienceTopic(topicId);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [graded, setGraded] = useState(false);

  // Reset quiz state and stop speech when switching between topics
  useEffect(() => {
    setAnswers({});
    setHintsOpen({});
    setGraded(false);
    stopSpeech();
    return () => stopSpeech();
  }, [topicId]);

  if (!topic) {
    return (
      <div className="page">
        <header className="editor-topbar">
          <Link to="/subjects/inquiry" className="btn btn--ghost btn--sm">
            <ArrowLeft size={17} aria-hidden="true" />
            Inquiry
          </Link>
        </header>
        <div className="empty-state">
          <h2>Science topic not found</h2>
          <p>Pick a topic from Inquiry · Science.</p>
          <Link to="/subjects/inquiry" className="btn btn--primary" style={{ marginTop: '0.75rem' }}>
            Back to Inquiry
          </Link>
        </div>
      </div>
    );
  }

  const Icon = TOPIC_ICON[topic.id];
  const score = topic.questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0,
  );
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="page">
      <header className="editor-topbar">
        <Link to="/subjects/inquiry" className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          Inquiry
        </Link>
        <span className="muted" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
          Science · {topic.title}
        </span>
      </header>

      {/* Quick topic switcher */}
      <nav className="science-topic-tabs" aria-label="Science topics">
        {SCIENCE_TOPICS.map((t) => {
          const TIcon = TOPIC_ICON[t.id];
          const isCurrent = t.id === topic.id;
          return (
            <Link
              key={t.id}
              to={`/subjects/inquiry/${t.id}`}
              className={`science-topic-tab${isCurrent ? ' science-topic-tab--active' : ''}`}
              style={isCurrent ? { borderColor: t.accent, color: t.accent, background: t.softBg } : undefined}
            >
              <TIcon size={15} aria-hidden="true" />
              {t.title}
            </Link>
          );
        })}
      </nav>

      <header className="page-header" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span
            className="topic-card__icon"
            style={{ background: topic.softBg, color: topic.accent }}
            aria-hidden="true"
          >
            <Icon size={24} strokeWidth={2.2} />
          </span>
          <div>
            <h1>{topic.title}</h1>
            <p className="muted">{topic.shortDesc}</p>
          </div>
        </div>
      </header>

      {/* 1. Interactive Labelled Diagram or Real Geographic Atlas Map */}
      {topic.id === 'india-capitals' ? (
        <InteractiveGeoMap mode="india" accent={topic.accent} />
      ) : topic.id === 'world-capitals' ? (
        <InteractiveGeoMap mode="world" accent={topic.accent} />
      ) : (
        <ScienceDiagram key={topic.id} topic={topic} />
      )}

      {/* 2. Key Concepts */}
      <section className="science-section">
        <h2 className="science-section__title">Key Concepts</h2>
        <div className="science-concepts-grid">
          {topic.concepts.map((c) => (
            <div key={c.title} className="science-concept-card">
              <div className="science-concept-card__title" style={{ color: topic.accent }}>
                {c.title}
              </div>
              <p className="science-concept-card__text">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Practice Quiz */}
      <section className="science-section">
        <div className="science-quiz-head">
          <div>
            <h2 className="science-section__title" style={{ marginBottom: '0.15rem' }}>
              Quick Science Check
            </h2>
            <p className="muted" style={{ fontSize: '0.86rem' }}>
              Test what you learned from the diagram and concepts ({topic.questions.length} questions).
            </p>
          </div>
          <div className="row-actions">
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => setGraded(true)}
              disabled={answeredCount === 0}
            >
              <CheckCircle2 size={15} aria-hidden="true" />
              Check Score
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setAnswers({});
                setHintsOpen({});
                setGraded(false);
              }}
            >
              <RotateCcw size={15} aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        {graded ? (
          <div
            className="science-score-banner"
            style={{ borderColor: topic.accent, background: topic.softBg }}
          >
            <strong>
              Score: {score} / {topic.questions.length}
            </strong>
            <span>
              {score === topic.questions.length
                ? 'Amazing work! You got every question right!'
                : 'Great try! Read the explanations below to learn more.'}
            </span>
          </div>
        ) : null}

        <div className="science-quiz-list">
          {topic.questions.map((q, idx) => {
            const picked = answers[q.id];
            const showHint = Boolean(hintsOpen[q.id]);

            return (
              <div key={q.id} className="science-q-card">
                <div className="science-q-card__top">
                  <div className="science-q-card__prompt">
                    <span className="science-q-card__num">{idx + 1}.</span> {q.prompt}
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() =>
                      setHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                  >
                    <Lightbulb size={14} aria-hidden="true" />
                    {showHint ? 'Hide Hint' : 'Hint'}
                  </button>
                </div>

                {showHint ? <p className="science-q-hint">💡 {q.hint}</p> : null}

                <div className="science-q-options">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    let cls = 'science-q-opt';
                    if (isPicked) cls += ' science-q-opt--selected';
                    if (graded) {
                      if (optIdx === q.correctIndex) cls += ' science-q-opt--ok';
                      else if (isPicked) cls += ' science-q-opt--bad';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        className={cls}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                      >
                        <span className="science-q-opt__letter">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {graded ? (
                  <p className="science-q-explain">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
