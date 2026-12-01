import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, CheckCircle2, Lock, RotateCcw, Volume2 } from 'lucide-react';
import { getLearner } from '../../../db/store';
import {
  buildCrosswordGrid,
  getSpellBeeSet,
  SPELL_BEE_TOTAL_MARKS,
} from '../data/spellBeeNov2026';
import { isSpeechSupported, speakText, stopSpeech } from '../../../lib/speech';
import type { ImoGrade } from '../../../types';

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '');
}

export function SpellBeeSessionPage() {
  const { set: setParam } = useParams<{ set: string }>();
  const paper = getSpellBeeSet(setParam);
  const [activeGrade, setActiveGrade] = useState<ImoGrade>(3);
  const canSpeak = isSpeechSupported();

  useEffect(() => {
    void getLearner().then((l) => {
      if (l?.grade) setActiveGrade(l.grade);
    });
    return () => stopSpeech();
  }, []);

  const [textVals, setTextVals] = useState<Record<string, string>>({});
  const [mcqVals, setMcqVals] = useState<Record<number, string>>({});
  const [cwVals, setCwVals] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const cwGrid = useMemo(() => buildCrosswordGrid(paper.crossword), [paper]);

  const setText = (key: string, val: string) =>
    setTextVals((prev) => ({ ...prev, [key]: val }));
  const setMcq = (i: number, letter: string) =>
    setMcqVals((prev) => ({ ...prev, [i]: letter }));
  const setCw = (r: number, c: number, val: string) =>
    setCwVals((prev) => ({ ...prev, [`${r}-${c}`]: val.toUpperCase() }));

  const computeScore = (): number => {
    let total = 0;
    paper.unscramble.forEach((it, i) => {
      if (normalize(textVals[`u-${i}`] ?? '') === normalize(it.answer)) total += 1;
    });
    paper.blanks.forEach((it, i) => {
      if (normalize(textVals[`b-${i}`] ?? '') === normalize(it.answer)) total += 1;
    });
    paper.mcq.forEach((it, i) => {
      if (mcqVals[i] === it.correct) total += 1;
    });
    paper.synonyms.forEach((it, i) => {
      if (normalize(textVals[`s-${i}`] ?? '') === normalize(it.answer)) total += 1;
    });
    paper.crossword.placements.forEach((p) => {
      let ok = true;
      for (let k = 0; k < p.word.length; k++) {
        const r = p.dir === 'A' ? p.r : p.r + k;
        const c = p.dir === 'A' ? p.c + k : p.c;
        const v = (cwVals[`${r}-${c}`] ?? '').toUpperCase();
        if (v !== p.word[k]) {
          ok = false;
          break;
        }
      }
      if (ok) total += 1;
    });
    return total;
  };

  const handleCheck = () => {
    setScore(computeScore());
    setGraded(true);
  };

  const handleReset = () => {
    setTextVals({});
    setMcqVals({});
    setCwVals({});
    setGraded(false);
    setScore(null);
  };

  const textClass = (key: string, answer: string): string => {
    if (!graded) return 'spell-input';
    const v = normalize(textVals[key] ?? '');
    if (!v) return 'spell-input';
    return v === normalize(answer) ? 'spell-input spell-input--ok' : 'spell-input spell-input--bad';
  };

  const optClass = (i: number, letter: string): string => {
    const classes = ['spell-opt'];
    if (mcqVals[i] === letter) classes.push('spell-opt--selected');
    if (graded) {
      if (letter === paper.mcq[i].correct) classes.push('spell-opt--ok');
      else if (mcqVals[i] === letter) classes.push('spell-opt--bad');
    }
    return classes.join(' ');
  };

  const cwClass = (r: number, c: number, correctLetter: string): string => {
    if (!graded) return 'spell-cw-input';
    const v = (cwVals[`${r}-${c}`] ?? '').toUpperCase();
    if (!v) return 'spell-cw-input';
    return v === correctLetter ? 'spell-cw-input spell-cw-input--ok' : 'spell-cw-input spell-cw-input--bad';
  };

  const acrossClues = paper.crossword.placements.filter((p) => p.dir === 'A');
  const downClues = paper.crossword.placements.filter((p) => p.dir === 'D');

  if (activeGrade !== 3) {
    return (
      <div className="page">
        <header className="editor-topbar">
          <Link to="/subjects/english/spell-bee" className="btn btn--ghost btn--sm">
            <ArrowLeft size={17} aria-hidden="true" />
            Spell Bee
          </Link>
        </header>
        <div className="empty-state" style={{ padding: '2.5rem 1.5rem' }}>
          <Lock size={30} aria-hidden="true" />
          <h2 style={{ marginTop: '0.25rem' }}>Spell Bee Grade {activeGrade} — Coming Soon</h2>
          <p style={{ maxWidth: 460 }}>
            Spelling Bee papers for Grade {activeGrade} are not available yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="editor-topbar">
        <Link to="/subjects/english/spell-bee/november" className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          November
        </Link>
        <span className="muted exam-header-title" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
          Spell Bee · November · {paper.label}
        </span>
      </header>

      <div className="spell-toolbar">
        <button type="button" className="btn btn--primary btn--sm" onClick={handleCheck}>
          <CheckCircle2 size={15} aria-hidden="true" />
          Check Score
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={handleReset}>
          <RotateCcw size={15} aria-hidden="true" />
          Clear All
        </button>
        <span className="spell-toolbar__score">
          Score: {score ?? '—'} / {SPELL_BEE_TOTAL_MARKS}
        </span>
      </div>

      <div className="spell-paper">
        <div className="spell-paper__header">
          <span className="spell-paper__eyebrow">
            <CalendarCheck size={14} aria-hidden="true" />
            {paper.label}
          </span>
          <h1 className="spell-paper__title">{paper.title}</h1>
          <p className="spell-paper__sub">{paper.subtitle}</p>
        </div>

        <section className="spell-task">
          <div className="spell-task__head">
            <div className="spell-task__title">Task 1: Unscramble the letters to form meaningful words.</div>
            <div className="spell-task__marks">[10 Marks]</div>
          </div>
          <div className="spell-grid-2">
            {paper.unscramble.map((it, i) => (
              <div key={i} className="spell-row">
                <span className="spell-row__num">{i + 1}.</span>
                {canSpeak ? (
                  <button
                    type="button"
                    className="spell-speak-btn"
                    onClick={() => speakText(it.answer)}
                    aria-label={`Listen to word ${i + 1}`}
                    title="Hear word aloud"
                  >
                    <Volume2 size={16} aria-hidden="true" />
                  </button>
                ) : null}
                <span className="spell-scramble">{it.scrambled}</span>
                <input
                  type="text"
                  className={textClass(`u-${i}`, it.answer)}
                  value={textVals[`u-${i}`] ?? ''}
                  onChange={(e) => setText(`u-${i}`, e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={`Unscramble word ${i + 1}`}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="spell-task">
          <div className="spell-task__head">
            <div className="spell-task__title">Task 2: Write the correct word by filling in the blanks.</div>
            <div className="spell-task__marks">[10 Marks]</div>
          </div>
          <div className="spell-grid-2">
            {paper.blanks.map((it, i) => (
              <div key={i} className="spell-row">
                <span className="spell-row__num">{i + 1}.</span>
                {canSpeak ? (
                  <button
                    type="button"
                    className="spell-speak-btn"
                    onClick={() => speakText(it.answer)}
                    aria-label={`Listen to word ${i + 1}`}
                    title="Hear word aloud"
                  >
                    <Volume2 size={16} aria-hidden="true" />
                  </button>
                ) : null}
                <span className="spell-pattern">{it.pattern}</span>
                <input
                  type="text"
                  className={textClass(`b-${i}`, it.answer)}
                  value={textVals[`b-${i}`] ?? ''}
                  onChange={(e) => setText(`b-${i}`, e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={`Fill in the blank word ${i + 1}`}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="spell-task">
          <div className="spell-task__head">
            <div className="spell-task__title">Task 3: Circle (tap) the correct spelling.</div>
            <div className="spell-task__marks">[10 Marks]</div>
          </div>
          <div className="spell-mcq">
            {paper.mcq.map((it, i) => {
              const spokenWord = it.options.find((o) => o.letter === it.correct)?.text ?? '';
              return (
                <div key={i} className="spell-mcq-item">
                  <span className="spell-mcq-item__num">{i + 1}.</span>
                  {canSpeak && spokenWord ? (
                    <button
                      type="button"
                      className="spell-speak-btn"
                      onClick={() => speakText(spokenWord)}
                      aria-label={`Listen to spelling word ${i + 1}`}
                      title="Hear word aloud"
                    >
                      <Volume2 size={16} aria-hidden="true" />
                    </button>
                  ) : null}
                  {it.options.map((opt) => (
                    <button
                      key={opt.letter}
                      type="button"
                      className={optClass(i, opt.letter)}
                      onClick={() => setMcq(i, opt.letter)}
                    >
                      {opt.letter}) {opt.text}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        <section className="spell-task">
          <div className="spell-task__head">
            <div className="spell-task__title">
              Task 4: Write the {paper.id === 'set1' ? 'spelling word for the synonym' : 'synonym for the word'} listed below.
            </div>
            <div className="spell-task__marks">[30 Marks]</div>
          </div>
          <div className="spell-grid-3">
            {paper.synonyms.map((it, i) => (
              <div key={i} className="spell-row">
                <span className="spell-row__num">{i + 1}.</span>
                {canSpeak ? (
                  <button
                    type="button"
                    className="spell-speak-btn"
                    onClick={() => speakText(it.prompt)}
                    aria-label={`Listen to prompt ${i + 1}`}
                    title="Hear clue word aloud"
                  >
                    <Volume2 size={16} aria-hidden="true" />
                  </button>
                ) : null}
                <span className="spell-prompt">{it.prompt}</span>
                <input
                  type="text"
                  className={textClass(`s-${i}`, it.answer)}
                  value={textVals[`s-${i}`] ?? ''}
                  onChange={(e) => setText(`s-${i}`, e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={`Synonym answer ${i + 1}`}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="spell-task">
          <div className="spell-task__head">
            <div className="spell-task__title">Task 5: Crossword — write the words for the given synonyms.</div>
            <div className="spell-task__marks">[12 Marks]</div>
          </div>
          <div className="spell-cw-wrap">
            <table className="spell-cw">
              <tbody>
                {cwGrid.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => {
                      if (!cell) {
                        return <td key={c} className="spell-cw-cell spell-cw-cell--black" />;
                      }
                      return (
                        <td key={c} className="spell-cw-cell">
                          {cell.nums.length > 0 ? (
                            <span className="spell-cw-num">{cell.nums.join('/')}</span>
                          ) : null}
                          <input
                            type="text"
                            maxLength={1}
                            className={cwClass(r, c, cell.letter)}
                            value={cwVals[`${r}-${c}`] ?? ''}
                            onChange={(e) => setCw(r, c, e.target.value)}
                            autoComplete="off"
                            spellCheck={false}
                            aria-label={`Crossword row ${r + 1} column ${c + 1}`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="spell-clues">
            <div className="spell-clue-col">
              <h4>Across</h4>
              <ul className="spell-clue-list">
                {acrossClues.map((p, i) => (
                  <li key={`a-${i}`} className="spell-clue-row">
                    {canSpeak ? (
                      <button
                        type="button"
                        className="spell-speak-btn spell-speak-btn--sm"
                        onClick={() => speakText(p.clue)}
                        aria-label={`Listen to across clue ${p.num}`}
                        title="Hear clue aloud"
                      >
                        <Volume2 size={14} aria-hidden="true" />
                      </button>
                    ) : null}
                    <span>{p.num}.</span> {p.clue} ({p.word.length})
                  </li>
                ))}
              </ul>
            </div>
            <div className="spell-clue-col">
              <h4>Down</h4>
              <ul className="spell-clue-list">
                {downClues.map((p, i) => (
                  <li key={`d-${i}`} className="spell-clue-row">
                    {canSpeak ? (
                      <button
                        type="button"
                        className="spell-speak-btn spell-speak-btn--sm"
                        onClick={() => speakText(p.clue)}
                        aria-label={`Listen to down clue ${p.num}`}
                        title="Hear clue aloud"
                      >
                        <Volume2 size={14} aria-hidden="true" />
                      </button>
                    ) : null}
                    <span>{p.num}.</span> {p.clue} ({p.word.length})
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <div className="row-actions" style={{ marginBottom: '2rem' }}>
        <Link to="/subjects/english/spell-bee/november" className="btn btn--secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Sets
        </Link>
      </div>
    </div>
  );
}