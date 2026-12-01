import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flag,
  Lightbulb,
  Loader2,
  PanelRightClose,
  Pause,
  PenTool,
  Play,
  Send,
  Sparkles,
  Timer,
  X,
  XCircle,
} from 'lucide-react';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { QuestionVisualView } from '../components/QuestionVisual';
import { RoughScratchPad } from '../../../components/RoughScratchPad';
import { fetchSimilarAiQuestion } from '../../../lib/aiSimilar';
import { newId } from '../../../lib/ids';
import { buildImoExamPaper, getQuestionHint, IMO_SECTION_META } from '../data/imoGrade3';
import { getSettings, getUnresolvedMistakes, saveMathSession } from '../../../db/store';
import type {
  ExamAnswerRecord,
  ImoGrade,
  ImoQuestion,
  ImoSectionId,
  MathSession,
  Stroke,
} from '../../../types';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface AiPracticeTab {
  question: ImoQuestion;
  selectedIndex: number | null;
  checked: boolean;
}

export function MathSessionPage() {
  const { grade: gradeParam, section: sectionParam } = useParams<{
    grade: string;
    section: ImoSectionId;
  }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const grade = (Number(gradeParam) || 3) as ImoGrade;
  const section: ImoSectionId =
    sectionParam && sectionParam in IMO_SECTION_META ? sectionParam : 'logicalReasoning';

  const timerParam = Number(searchParams.get('timer') || 0);
  const timedMode = Number.isFinite(timerParam) && timerParam > 0;
  const initialTimerSec = timedMode ? Math.round(timerParam * 60) : 0;

  const [questions, setQuestions] = useState<ImoQuestion[]>(() =>
    section === 'mistakeReview' ? [] : buildImoExamPaper(grade, section),
  );
  const [loadingQuestions, setLoadingQuestions] = useState(section === 'mistakeReview');

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [started] = useState(() => new Date().toISOString());
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [timeUpOpen, setTimeUpOpen] = useState(false);
  const [scratchOpen, setScratchOpen] = useState(false);
  const [scratchStrokes, setScratchStrokes] = useState<Stroke[]>([]);
  const [hintOpenKey, setHintOpenKey] = useState<string | null>(null);

  // Timer & per-question elapsed seconds
  const [remainingSec, setRemainingSec] = useState(initialTimerSec);
  const [timerPaused, setTimerPaused] = useState(false);
  const [elapsedTotalSec, setElapsedTotalSec] = useState(0);
  const perQuestionSecRef = useRef<Record<string, number>>({});
  const currentQIdRef = useRef<string | null>(null);

  // Per-question AI similar practice tabs (keyed by original question.id)
  const [aiEnabled, setAiEnabled] = useState(false);
  const [aiTabsByQ, setAiTabsByQ] = useState<Record<string, AiPracticeTab[]>>({});
  const [activeTabId, setActiveTabId] = useState<'original' | string>('original');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    void getSettings()
      .then((s) => setAiEnabled(Boolean(s.aiSimilarEnabled)))
      .catch(() => setAiEnabled(false));
  }, []);

  useEffect(() => {
    if (section !== 'mistakeReview') {
      setQuestions(buildImoExamPaper(grade, section));
      setLoadingQuestions(false);
      return;
    }
    setLoadingQuestions(true);
    void getUnresolvedMistakes(grade).then((list) => {
      setQuestions(list);
      setLoadingQuestions(false);
    });
  }, [grade, section]);

  const currentQuestionId = questions[index]?.id ?? null;
  currentQIdRef.current = currentQuestionId;

  // Tick every second for per-question time stats and optional countdown timer
  useEffect(() => {
    if (loadingQuestions || questions.length === 0 || timerPaused) return;
    const id = window.setInterval(() => {
      const activeId = currentQIdRef.current;
      if (activeId) {
        perQuestionSecRef.current[activeId] = (perQuestionSecRef.current[activeId] ?? 0) + 1;
      }
      setElapsedTotalSec((s) => s + 1);
      if (timedMode) {
        setRemainingSec((prev) => {
          if (prev <= 1) {
            setTimerPaused(true);
            setTimeUpOpen(true);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [loadingQuestions, questions.length, timerPaused, timedMode]);

  if (loadingQuestions) {
    return (
      <p className="muted" role="status">
        Loading questions…
      </p>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="empty-state">
        <p>
          {section === 'mistakeReview'
            ? 'All caught up! You have no unresolved mistakes left to retry.'
            : 'This IMO grade section is not available yet.'}
        </p>
        <Link to="/subjects/maths" className="btn btn--primary">
          Back to Maths
        </Link>
      </div>
    );
  }

  const q = questions[index];
  const sectionMeta = IMO_SECTION_META[section];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const isCurrentFlagged = Boolean(flagged[q.id]);
  const selectedForCurrent = answers[q.id];

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const toggleFlagCurrent = () => {
    setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
  };

  const currentAiTabs = aiTabsByQ[q.id] ?? [];
  const activeAiTab =
    activeTabId === 'original'
      ? null
      : (currentAiTabs.find((t) => t.question.id === activeTabId) ?? null);

  const goToQuestion = (nextIdx: number) => {
    setIndex(nextIdx);
    setActiveTabId('original');
    setAiError(null);
  };

  const selectOption = (optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
  };

  const handleGenerateSimilar = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const similar = await fetchSimilarAiQuestion(q);
      const newTab: AiPracticeTab = {
        question: similar,
        selectedIndex: null,
        checked: false,
      };
      setAiTabsByQ((prev) => ({
        ...prev,
        [q.id]: [...(prev[q.id] ?? []), newTab],
      }));
      setActiveTabId(similar.id);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Could not generate a similar question.');
    } finally {
      setAiLoading(false);
    }
  };

  const updateAiTab = (tabId: string, updater: (t: AiPracticeTab) => AiPracticeTab) => {
    setAiTabsByQ((prev) => ({
      ...prev,
      [q.id]: (prev[q.id] ?? []).map((t) => (t.question.id === tabId ? updater(t) : t)),
    }));
  };

  const closeAiTab = (tabId: string) => {
    setAiTabsByQ((prev) => ({
      ...prev,
      [q.id]: (prev[q.id] ?? []).filter((t) => t.question.id !== tabId),
    }));
    if (activeTabId === tabId) setActiveTabId('original');
  };

  const submitExam = async () => {
    const records: ExamAnswerRecord[] = questions.map((item) => ({
      questionId: item.id,
      prompt: item.prompt,
      visual: item.visual,
      subtopic: item.subtopic,
      section: item.section,
      marks: item.marks,
      options: item.options,
      correctIndex: item.correctIndex,
      selectedIndex: answers[item.id] ?? null,
      explanation: item.explanation,
      timeSpentSec: perQuestionSecRef.current[item.id] ?? 0,
      flagged: Boolean(flagged[item.id]),
    }));

    const correctCount = records.filter((r) => r.selectedIndex === r.correctIndex).length;
    const totalMarks = records.reduce((sum, r) => sum + r.marks, 0);
    const earnedMarks = records.reduce(
      (sum, r) => sum + (r.selectedIndex === r.correctIndex ? r.marks : 0),
      0,
    );

    const session: MathSession = {
      id: newId(),
      grade,
      section,
      startedAt: started,
      completedAt: new Date().toISOString(),
      durationSec: elapsedTotalSec,
      timedMode,
      questionCount: questions.length,
      correctCount,
      totalMarks,
      earnedMarks,
      records,
    };

    await saveMathSession(session);
    navigate(`/math/summary/${session.id}`, { state: { session } });
  };

  const handleSubmitClick = () => {
    if (unansweredCount > 0 || flaggedCount > 0) {
      setConfirmSubmit(true);
    } else {
      void submitExam();
    }
  };

  return (
    <div className={`math-session-layout${scratchOpen ? ' math-session-layout--open' : ''}`}>
      <div className="math-session__question">
        <header className="editor-topbar">
          <Link to="/subjects/maths" className="btn btn--ghost btn--sm">
            <ArrowLeft size={17} aria-hidden="true" />
            Maths
          </Link>
          <span
            className="muted exam-header-title"
            style={{ fontWeight: 700, fontSize: '0.88rem' }}
          >
            Grade {grade} · {sectionMeta.title}
          </span>
          <div className="row-actions" style={{ gap: '0.45rem' }}>
            {timedMode ? (
              <div
                className={`exam-timer-pill${
                  remainingSec <= 300 ? ' exam-timer-pill--low' : ''
                }${timerPaused ? ' exam-timer-pill--paused' : ''}`}
                role="timer"
                aria-label={`Time remaining ${formatClock(remainingSec)}`}
              >
                <Timer size={14} aria-hidden="true" />
                <span>{formatClock(remainingSec)}</span>
                <button
                  type="button"
                  className="exam-timer-pill__btn"
                  onClick={() => setTimerPaused((p) => !p)}
                  aria-label={timerPaused ? 'Resume timer' : 'Pause timer'}
                  title={timerPaused ? 'Resume timer' : 'Pause timer'}
                >
                  {timerPaused ? <Play size={13} /> : <Pause size={13} />}
                </button>
              </div>
            ) : null}
            <button type="button" className="btn btn--primary btn--sm" onClick={handleSubmitClick}>
              <Send size={15} aria-hidden="true" />
              Submit ({answeredCount}/{questions.length})
            </button>
          </div>
        </header>

        {/* Question palette pills */}
        <nav className="exam-palette" aria-label="Question navigator">
          {questions.map((item, idx) => {
            const isAnswered = answers[item.id] !== undefined;
            const isFlagged = Boolean(flagged[item.id]);
            const isCurrent = idx === index;
            return (
              <button
                key={item.id}
                type="button"
                className={`exam-pill${isCurrent ? ' exam-pill--current' : ''}${
                  isAnswered ? ' exam-pill--answered' : ''
                }${isFlagged ? ' exam-pill--flagged' : ''}`}
                onClick={() => goToQuestion(idx)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ', unanswered'}${
                  isFlagged ? ', flagged for review' : ''
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </nav>

        {/* Same-screen tabs: shown only when enabled in Parent Settings */}
        {aiEnabled ? (
          <div className="ai-tabs-bar">
            <div className="ai-tabs-list" role="tablist" aria-label="Question tabs">
              <button
                type="button"
                role="tab"
                aria-selected={activeTabId === 'original'}
                className={`ai-tab${activeTabId === 'original' ? ' ai-tab--active' : ''}`}
                onClick={() => setActiveTabId('original')}
              >
                Exam Q{index + 1}
              </button>
              {currentAiTabs.map((tab, i) => (
                <span
                  key={tab.question.id}
                  className={`ai-tab ai-tab--ai${
                    activeTabId === tab.question.id ? ' ai-tab--active' : ''
                  }`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTabId === tab.question.id}
                    className="ai-tab__btn"
                    onClick={() => setActiveTabId(tab.question.id)}
                  >
                    <Sparkles size={13} aria-hidden="true" />
                    <span>AI Similar {i + 1}</span>
                  </button>
                  <button
                    type="button"
                    className="ai-tab__close"
                    onClick={() => closeAiTab(tab.question.id)}
                    aria-label={`Close AI Similar ${i + 1}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>

            <button
              type="button"
              className="btn btn--secondary btn--sm ai-gen-btn"
              disabled={aiLoading}
              onClick={() => void handleGenerateSimilar()}
            >
              {aiLoading ? (
                <Loader2 size={15} className="spin" aria-hidden="true" />
              ) : (
                <Sparkles size={15} aria-hidden="true" />
              )}
              <span>{aiLoading ? 'Generating…' : 'AI Similar Question'}</span>
            </button>
          </div>
        ) : null}

        {aiError ? (
          <p className="form-error" role="alert">
            {aiError}
          </p>
        ) : null}

        {/* Active Tab Content */}
        {activeAiTab ? (
          <div key={activeAiTab.question.id} className="question-enter">
            <div className="math-question-card ai-question-card" style={{ textAlign: 'left', padding: '1.5rem' }}>
              <div className="exam-q-meta">
                <span
                  className="grade-pill"
                  style={{ marginBottom: 0, background: 'var(--notes-soft)', color: 'var(--notes)' }}
                >
                  <Sparkles size={13} aria-hidden="true" /> AI Practice · {activeAiTab.question.subtopic}
                </span>
                <button
                  type="button"
                  className={`hint-btn${hintOpenKey === activeAiTab.question.id ? ' hint-btn--active' : ''}`}
                  aria-expanded={hintOpenKey === activeAiTab.question.id}
                  onClick={() =>
                    setHintOpenKey((prev) =>
                      prev === activeAiTab.question.id ? null : activeAiTab.question.id,
                    )
                  }
                >
                  <Lightbulb size={14} aria-hidden="true" />
                  <span>{hintOpenKey === activeAiTab.question.id ? 'Hide Hint' : 'Hint'}</span>
                </button>
              </div>
              <p className="math-prompt" style={{ fontSize: '1.22rem', marginTop: '0.85rem', lineHeight: 1.5 }}>
                {activeAiTab.question.prompt}
              </p>
              <QuestionVisualView visual={activeAiTab.question.visual} />
              {hintOpenKey === activeAiTab.question.id ? (
                <div className="hint-box" role="note">
                  <Lightbulb size={16} aria-hidden="true" className="hint-box__icon" />
                  <div>
                    <strong>Hint (steps to try):</strong> {getQuestionHint(activeAiTab.question)}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mcq-grid" role="radiogroup" aria-label="Options for AI similar question">
              {activeAiTab.question.options.map((opt, optIdx) => {
                const chosen = activeAiTab.selectedIndex === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    role="radio"
                    aria-checked={chosen}
                    className={`mcq-option${chosen ? ' mcq-option--selected' : ''}`}
                    onClick={() =>
                      updateAiTab(activeAiTab.question.id, (t) => ({
                        ...t,
                        selectedIndex: optIdx,
                        checked: false,
                      }))
                    }
                  >
                    <span className="mcq-option__letter">{OPTION_LETTERS[optIdx]}</span>
                    <span className="mcq-option__text">{opt}</span>
                    {chosen ? <CheckCircle2 size={19} style={{ marginLeft: 'auto', flexShrink: 0 }} /> : null}
                  </button>
                );
              })}
            </div>

            {activeAiTab.checked ? (
              <div
                className={`review-card ${
                  activeAiTab.selectedIndex === activeAiTab.question.correctIndex
                    ? 'review-card--ok'
                    : 'review-card--wrong'
                }`}
                role="status"
              >
                <div className="review-card__head">
                  <span
                    className={`review-status ${
                      activeAiTab.selectedIndex === activeAiTab.question.correctIndex
                        ? 'review-status--ok'
                        : 'review-status--wrong'
                    }`}
                  >
                    {activeAiTab.selectedIndex === activeAiTab.question.correctIndex ? (
                      <>
                        <CheckCircle2 size={16} aria-hidden="true" /> Correct!
                      </>
                    ) : (
                      <>
                        <XCircle size={16} aria-hidden="true" /> Correct answer: (
                        {OPTION_LETTERS[activeAiTab.question.correctIndex]}){' '}
                        {activeAiTab.question.options[activeAiTab.question.correctIndex]}
                      </>
                    )}
                  </span>
                </div>
                <div className="review-explanation">
                  <strong>Explanation:</strong> {activeAiTab.question.explanation}
                </div>
              </div>
            ) : null}

            <div className="exam-nav-bar">
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setActiveTabId('original')}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Back to Exam Q{index + 1}
              </button>
              <button
                type="button"
                className="btn btn--primary"
                disabled={activeAiTab.selectedIndex === null}
                onClick={() =>
                  updateAiTab(activeAiTab.question.id, (t) => ({ ...t, checked: true }))
                }
              >
                Check Practice Answer
              </button>
            </div>
          </div>
        ) : (
          <div key={q.id} className="question-enter">
            <div className="math-question-card" style={{ textAlign: 'left', padding: '1.5rem' }}>
              <div className="exam-q-meta">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <span className="grade-pill" style={{ marginBottom: 0 }}>
                    Q{index + 1} of {questions.length} · {q.subtopic}
                  </span>
                  <span
                    className="grade-pill"
                    style={{
                      marginBottom: 0,
                      background: q.marks === 2 ? 'var(--warn-soft)' : 'var(--notes-soft)',
                      color: q.marks === 2 ? 'var(--warn)' : 'var(--notes)',
                    }}
                  >
                    {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
                  </span>
                </div>
                <div className="row-actions" style={{ gap: '0.4rem' }}>
                  <button
                    type="button"
                    className={`flag-btn${isCurrentFlagged ? ' flag-btn--active' : ''}`}
                    aria-pressed={isCurrentFlagged}
                    onClick={toggleFlagCurrent}
                    title={isCurrentFlagged ? 'Remove review flag' : 'Flag this question to review later'}
                  >
                    <Flag size={13} aria-hidden="true" />
                    <span>{isCurrentFlagged ? 'Flagged' : 'Flag'}</span>
                  </button>
                  <button
                    type="button"
                    className={`hint-btn${hintOpenKey === q.id ? ' hint-btn--active' : ''}`}
                    aria-expanded={hintOpenKey === q.id}
                    onClick={() => setHintOpenKey((prev) => (prev === q.id ? null : q.id))}
                  >
                    <Lightbulb size={14} aria-hidden="true" />
                    <span>{hintOpenKey === q.id ? 'Hide Hint' : 'Hint'}</span>
                  </button>
                </div>
              </div>
              <p className="math-prompt" style={{ fontSize: '1.22rem', marginTop: '0.85rem', lineHeight: 1.5 }}>
                {q.prompt}
              </p>
              <QuestionVisualView visual={q.visual} />
              {hintOpenKey === q.id ? (
                <div className="hint-box" role="note">
                  <Lightbulb size={16} aria-hidden="true" className="hint-box__icon" />
                  <div>
                    <strong>Hint (steps to try):</strong> {getQuestionHint(q)}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mcq-grid" role="radiogroup" aria-label={`Options for question ${index + 1}`}>
              {q.options.map((opt, optIdx) => {
                const chosen = selectedForCurrent === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    role="radio"
                    aria-checked={chosen}
                    className={`mcq-option${chosen ? ' mcq-option--selected' : ''}`}
                    onClick={() => selectOption(optIdx)}
                  >
                    <span className="mcq-option__letter">{OPTION_LETTERS[optIdx]}</span>
                    <span className="mcq-option__text">{opt}</span>
                    {chosen ? <CheckCircle2 size={19} style={{ marginLeft: 'auto', flexShrink: 0 }} /> : null}
                  </button>
                );
              })}
            </div>

            <div className="exam-nav-bar">
              <button
                type="button"
                className="btn btn--secondary"
                disabled={index === 0}
                onClick={() => goToQuestion(Math.max(0, index - 1))}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                Previous
              </button>

              {index < questions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => goToQuestion(Math.min(questions.length - 1, index + 1))}
                >
                  Next
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              ) : (
                <button type="button" className="btn btn--primary" onClick={handleSubmitClick}>
                  <Send size={16} aria-hidden="true" />
                  Finish &amp; See Results
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {scratchOpen ? (
        <aside id="math-scratch-panel" className="math-session__scratch" aria-label="Rough work">
          <div className="math-session__scratch-head">
            <span className="scratch-pad__title">
              <PenTool size={16} aria-hidden="true" />
              Rough work
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setScratchOpen(false)}
            >
              <PanelRightClose size={16} aria-hidden="true" />
              Hide
            </button>
          </div>
          <RoughScratchPad
            compact
            strokes={scratchStrokes}
            onChange={setScratchStrokes}
            title=""
          />
        </aside>
      ) : (
        createPortal(
          <button
            type="button"
            className="scratch-side-btn"
            onClick={() => setScratchOpen(true)}
            aria-expanded={false}
            aria-controls="math-scratch-panel"
          >
            <PenTool size={19} aria-hidden="true" />
            <span>Rough</span>
          </button>,
          document.body,
        )
      )}

      {confirmSubmit ? (
        <ConfirmDialog
          title="Submit exam now?"
          message={
            [
              unansweredCount > 0
                ? `${unansweredCount} unanswered question${unansweredCount === 1 ? '' : 's'}`
                : null,
              flaggedCount > 0
                ? `${flaggedCount} flagged question${flaggedCount === 1 ? '' : 's'} for review`
                : null,
            ]
              .filter(Boolean)
              .join(' and ') +
            '. Submit anyway to view your results and explanations?'
          }
          confirmLabel="Submit exam"
          onCancel={() => setConfirmSubmit(false)}
          onConfirm={() => {
            setConfirmSubmit(false);
            void submitExam();
          }}
        />
      ) : null}

      {timeUpOpen ? (
        <ConfirmDialog
          title="Time is up!"
          message="Your 60-minute timer has finished. Would you like to submit your exam now to see your score and explanations?"
          confirmLabel="Submit exam"
          onCancel={() => setTimeUpOpen(false)}
          onConfirm={() => {
            setTimeUpOpen(false);
            void submitExam();
          }}
        />
      ) : null}
    </div>
  );
}
