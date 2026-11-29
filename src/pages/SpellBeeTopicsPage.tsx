import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, CalendarCheck } from 'lucide-react';

const sets = [
  {
    id: 'set1',
    title: 'Set A',
    description: 'Unscramble, fill the blanks, correct spelling, synonyms & crossword.',
    tasks: 5,
    marks: 72,
  },
  {
    id: 'set2',
    title: 'Set B',
    description: 'A second full paper with fresh words, synonyms & crossword.',
    tasks: 5,
    marks: 72,
  },
];

export function SpellBeeTopicsPage() {
  return (
    <div className="page">
      <header className="editor-topbar">
        <Link to="/subjects/english/spell-bee" className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          Spell Bee
        </Link>
      </header>

      <header className="page-header">
        <div>
          <h1>Spell Bee · November</h1>
          <p className="muted">
            <Calendar size={14} style={{ verticalAlign: '-2px', marginRight: '0.3rem' }} aria-hidden="true" />
            Term 2 Spell Bee practice — pick a paper and start.
          </p>
        </div>
      </header>

      <div className="topic-grid">
        {sets.map((set) => (
          <Link
            key={set.id}
            to={`/subjects/english/spell-bee/november/${set.id}`}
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
              <div className="topic-card__title">{set.title}</div>
              <div className="topic-card__desc" style={{ marginTop: '0.2rem' }}>
                {set.description}
              </div>
              <div
                className="muted"
                style={{ fontSize: '0.78rem', fontWeight: 700, marginTop: '0.5rem' }}
              >
                {set.tasks} tasks · {set.marks} marks
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}