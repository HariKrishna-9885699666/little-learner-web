export type SubjectId = 'maths' | 'inquiry' | 'english' | 'hindi' | 'telugu';

export interface SubjectMeta {
  id: SubjectId;
  title: string;
  nativeLabel?: string;
  description: string;
  ready: boolean;
  accent: string;
  softBg: string;
  border: string;
  plannedModules: string[];
}

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'maths',
    title: 'Mathematics',
    description: 'IMO Olympiad exam prep, logical reasoning & problem solving',
    ready: true,
    accent: 'var(--math)',
    softBg: 'var(--math-soft)',
    border: 'var(--math-border)',
    plannedModules: [
      'SOF IMO Olympiad Exams',
      'Logical & Mathematical Reasoning',
      'Everyday Mathematics & Achievers (HOTS)',
    ],
  },
  {
    id: 'inquiry',
    title: 'Inquiry',
    description: 'Science topics with interactive labelled diagrams & quick quizzes',
    ready: true,
    accent: '#2e9b78',
    softBg: 'var(--rough-soft)',
    border: 'var(--rough-border)',
    plannedModules: [
      'Plants & Animals',
      'Human Body & Sense Organs',
      'Matter & Earth & Space',
    ],
  },
  {
    id: 'english',
    title: 'English',
    description: 'Reading comprehension, grammar, vocabulary & writing',
    ready: true,
    accent: 'var(--notes)',
    softBg: 'var(--notes-soft)',
    border: 'var(--notes-border)',
    plannedModules: [
      'Grammar & Sentence Building',
      'Reading Passages & Comprehension',
      'Vocabulary & Spelling',
      'Spell Bee',
    ],
  },
  {
    id: 'hindi',
    title: 'Hindi',
    nativeLabel: 'हिन्दी',
    description: 'Vyakaran, shabd bhandar, reading & practice exercises',
    ready: false,
    accent: '#d97706',
    softBg: 'var(--warn-soft)',
    border: '#f2d59b',
    plannedModules: [
      'शब्द और वाक्य अभ्यास',
      'व्याकरण (Vyakaran)',
      'पठन और प्रश्नोत्तर',
    ],
  },
  {
    id: 'telugu',
    title: 'Telugu',
    nativeLabel: 'తెలుగు',
    description: 'Vyakaranam, padalu, reading stories & practice',
    ready: false,
    accent: '#7c5cbf',
    softBg: 'rgba(124, 92, 191, 0.12)',
    border: 'rgba(124, 92, 191, 0.32)',
    plannedModules: [
      'పదాలు మరియు వాక్యాలు',
      'వ్యాకరణం (Vyakaranam)',
      'కథలు మరియు ప్రశ్నలు',
    ],
  },
];

export function getSubject(id?: string): SubjectMeta | undefined {
  return SUBJECTS.find((s) => s.id === id);
}
