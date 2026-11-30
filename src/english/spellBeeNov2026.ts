export interface UnscrambleItem {
  scrambled: string;
  answer: string;
}

export interface BlankItem {
  pattern: string;
  answer: string;
}

export interface McqOption {
  letter: string;
  text: string;
}

export interface McqItem {
  options: McqOption[];
  correct: string;
}

export interface SynonymItem {
  prompt: string;
  answer: string;
}

export interface CrosswordPlacement {
  word: string;
  clue: string;
  dir: 'A' | 'D';
  r: number;
  c: number;
  num: number;
}

export interface CrosswordData {
  rows: number;
  cols: number;
  placements: CrosswordPlacement[];
}

export interface SpellBeeSet {
  id: 'set1' | 'set2';
  label: string;
  title: string;
  subtitle: string;
  unscramble: UnscrambleItem[];
  blanks: BlankItem[];
  mcq: McqItem[];
  synonyms: SynonymItem[];
  crossword: CrosswordData;
}

const SET_A: SpellBeeSet = {
  id: 'set1',
  label: 'SET - A',
  title: 'Term 2 Spell Bee Complete Assessment — November 2026',
  subtitle: 'Unscramble · Fill the blanks · Correct spelling · Synonyms · Crossword',
  unscramble: [
    { scrambled: 'g i r t h s', answer: 'rights' },
    { scrambled: 'p r o t c e t i o n', answer: 'protection' },
    { scrambled: 'c o s i t e y', answer: 'society' },
    { scrambled: 'c o n t r i b u t o i n', answer: 'contribution' },
    { scrambled: 'm e d c i i n e', answer: 'medicine' },
    { scrambled: 'w a a r e n e s s', answer: 'awareness' },
    { scrambled: 'c o n v n e t i o n', answer: 'convention' },
    { scrambled: 'p r o i v s i o n', answer: 'provision' },
    { scrambled: 'c i t i z n e s h i p', answer: 'citizenship' },
    { scrambled: 'p o t e n t a i l', answer: 'potential' },
  ],
  blanks: [
    { pattern: 'e q _ a l _ t y', answer: 'equality' },
    { pattern: 'f r _ e d _ m', answer: 'freedom' },
    { pattern: 'r e s p _ n s _ b _ l i t y', answer: 'responsibility' },
    { pattern: 's _ p p _ r t', answer: 'support' },
    { pattern: 'w _ l f _ r e', answer: 'welfare' },
    { pattern: 'd _ v e l _ p m _ n t', answer: 'development' },
    { pattern: 'v _ i c _', answer: 'voice' },
    { pattern: 'c _ m p _ s s _ o n', answer: 'compassion' },
    { pattern: 's _ f _ g u _ r d', answer: 'safeguard' },
    { pattern: 't r _ d _ t _ o n', answer: 'tradition' },
  ],
  mcq: [
    {
      options: [
        { letter: 'A', text: 'custdy' },
        { letter: 'B', text: 'custody' },
        { letter: 'C', text: 'custodey' },
      ],
      correct: 'B',
    },
    {
      options: [
        { letter: 'A', text: 'interpert' },
        { letter: 'B', text: 'intrepret' },
        { letter: 'C', text: 'interpret' },
      ],
      correct: 'C',
    },
    {
      options: [
        { letter: 'A', text: 'fraction' },
        { letter: 'B', text: 'fracton' },
        { letter: 'C', text: 'fracsion' },
      ],
      correct: 'A',
    },
    {
      options: [
        { letter: 'A', text: 'convinse' },
        { letter: 'B', text: 'convince' },
        { letter: 'C', text: 'convnce' },
      ],
      correct: 'B',
    },
    {
      options: [
        { letter: 'A', text: 'insted' },
        { letter: 'B', text: 'instaed' },
        { letter: 'C', text: 'instead' },
      ],
      correct: 'C',
    },
    {
      options: [
        { letter: 'A', text: 'unfair' },
        { letter: 'B', text: 'unfare' },
        { letter: 'C', text: 'unfear' },
      ],
      correct: 'A',
    },
    {
      options: [
        { letter: 'A', text: 'meanwile' },
        { letter: 'B', text: 'meanwhile' },
        { letter: 'C', text: 'meenwhile' },
      ],
      correct: 'B',
    },
    {
      options: [
        { letter: 'A', text: 'advantge' },
        { letter: 'B', text: 'advantege' },
        { letter: 'C', text: 'advantage' },
      ],
      correct: 'C',
    },
    {
      options: [
        { letter: 'A', text: 'measure' },
        { letter: 'B', text: 'mesure' },
        { letter: 'C', text: 'measre' },
      ],
      correct: 'A',
    },
    {
      options: [
        { letter: 'A', text: 'revolv' },
        { letter: 'B', text: 'revolve' },
        { letter: 'C', text: 'revoilve' },
      ],
      correct: 'B',
    },
  ],
  synonyms: [
    { prompt: 'frightening', answer: 'fierce' },
    { prompt: 'unhurried', answer: 'sluggish' },
    { prompt: 'reflective', answer: 'nostalgic' },
    { prompt: 'attractive', answer: 'gorgeous' },
    { prompt: 'apprehensive', answer: 'frightened' },
    { prompt: 'constant', answer: 'persistent' },
    { prompt: 'determined', answer: 'persevering' },
    { prompt: 'extravagant', answer: 'lavish' },
    { prompt: 'respectful', answer: 'courteous' },
    { prompt: 'impressive', answer: 'remarkable' },
    { prompt: 'seasoned', answer: 'flavoured' },
    { prompt: 'glittering', answer: 'sparkly' },
    { prompt: 'interfering', answer: 'meddling' },
    { prompt: 'lively', answer: 'rollicking' },
    { prompt: 'partnership', answer: 'collaboration' },
    { prompt: 'acceptance', answer: 'inclusion' },
    { prompt: 'cheerful', answer: 'jovial' },
    { prompt: 'crimsoned', answer: 'blushed' },
    { prompt: 'dependable', answer: 'reliable' },
    { prompt: 'adaptable', answer: 'resilient' },
    { prompt: 'unwavering', answer: 'determined' },
    { prompt: 'powerful', answer: 'influential' },
    { prompt: 'challenging', answer: 'demanding' },
    { prompt: 'stunning', answer: 'breathtaking' },
    { prompt: 'responsibility', answer: 'accountability' },
    { prompt: 'composed', answer: 'unruffled' },
    { prompt: 'empathy', answer: 'tenderness' },
    { prompt: 'comforting', answer: 'soothing' },
    { prompt: 'insight', answer: 'awareness' },
    { prompt: 'flourishing', answer: 'thriving' },
  ],
  crossword: {
    rows: 19,
    cols: 13,
    placements: [
      { word: 'LAVISH', clue: 'extravagant', dir: 'A', r: 0, c: 2, num: 1 },
      { word: 'SPARKLY', clue: 'glittering', dir: 'D', r: 0, c: 6, num: 2 },
      { word: 'FIERCE', clue: 'frightening', dir: 'A', r: 3, c: 3, num: 3 },
      { word: 'NOSTALGIC', clue: 'reflective', dir: 'D', r: 3, c: 11, num: 4 },
      { word: 'SLUGGISH', clue: 'unhurried', dir: 'A', r: 5, c: 5, num: 5 },
      { word: 'FRIGHTENED', clue: 'apprehensive', dir: 'D', r: 7, c: 3, num: 6 },
      { word: 'REMARKABLE', clue: 'impressive', dir: 'A', r: 8, c: 3, num: 7 },
      { word: 'GORGEOUS', clue: 'attractive', dir: 'A', r: 10, c: 0, num: 8 },
      { word: 'COURTEOUS', clue: 'respectful', dir: 'D', r: 10, c: 9, num: 9 },
      { word: 'PERSEVERING', clue: 'determined', dir: 'A', r: 13, c: 2, num: 10 },
      { word: 'PERSISTENT', clue: 'constant', dir: 'A', r: 15, c: 2, num: 11 },
      { word: 'FLAVOURED', clue: 'seasoned', dir: 'A', r: 17, c: 4, num: 12 },
    ],
  },
};

const SET_B: SpellBeeSet = {
  id: 'set2',
  label: 'SET - B',
  title: 'Term 2 Spell Bee Complete Assessment — November 2026',
  subtitle: 'Unscramble · Fill the blanks · Correct spelling · Synonyms · Crossword',
  unscramble: [
    { scrambled: 'e q u l a i t y', answer: 'equality' },
    { scrambled: 'f r e d o m e', answer: 'freedom' },
    { scrambled: 'r e s p o n s i b l i t y', answer: 'responsibility' },
    { scrambled: 's u p o p r t', answer: 'support' },
    { scrambled: 'w e l a f r e', answer: 'welfare' },
    { scrambled: 'd e v l e o p m e n t', answer: 'development' },
    { scrambled: 'v o i e c', answer: 'voice' },
    { scrambled: 'c o m p a s i s o n', answer: 'compassion' },
    { scrambled: 's a f g e u a r d', answer: 'safeguard' },
    { scrambled: 't r a d t i i o n', answer: 'tradition' },
  ],
  blanks: [
    { pattern: 'c _ s t _ d y', answer: 'custody' },
    { pattern: '_ n t _ r p r _ t', answer: 'interpret' },
    { pattern: 'f r _ c t _ o n', answer: 'fraction' },
    { pattern: 'c _ n v _ n c e', answer: 'convince' },
    { pattern: '_ n s t _ a d', answer: 'instead' },
    { pattern: '_ n f _ i r', answer: 'unfair' },
    { pattern: 'm _ a n w h _ l e', answer: 'meanwhile' },
    { pattern: '_ d v _ n t _ g e', answer: 'advantage' },
    { pattern: 'm _ a s _ r e', answer: 'measure' },
    { pattern: 'r _ v _ l v e', answer: 'revolve' },
  ],
  mcq: [
    {
      options: [
        { letter: 'A', text: 'rights' },
        { letter: 'B', text: 'rigths' },
        { letter: 'C', text: 'rihgts' },
      ],
      correct: 'A',
    },
    {
      options: [
        { letter: 'A', text: 'protction' },
        { letter: 'B', text: 'protecton' },
        { letter: 'C', text: 'protection' },
      ],
      correct: 'C',
    },
    {
      options: [
        { letter: 'A', text: 'socity' },
        { letter: 'B', text: 'society' },
        { letter: 'C', text: 'soceity' },
      ],
      correct: 'B',
    },
    {
      options: [
        { letter: 'A', text: 'contribution' },
        { letter: 'B', text: 'contrbution' },
        { letter: 'C', text: 'contribtion' },
      ],
      correct: 'A',
    },
    {
      options: [
        { letter: 'A', text: 'medcine' },
        { letter: 'B', text: 'medicne' },
        { letter: 'C', text: 'medicine' },
      ],
      correct: 'C',
    },
    {
      options: [
        { letter: 'A', text: 'awarness' },
        { letter: 'B', text: 'awareness' },
        { letter: 'C', text: 'awarenes' },
      ],
      correct: 'B',
    },
    {
      options: [
        { letter: 'A', text: 'convention' },
        { letter: 'B', text: 'convntion' },
        { letter: 'C', text: 'conventon' },
      ],
      correct: 'A',
    },
    {
      options: [
        { letter: 'A', text: 'provison' },
        { letter: 'B', text: 'provsion' },
        { letter: 'C', text: 'provision' },
      ],
      correct: 'C',
    },
    {
      options: [
        { letter: 'A', text: 'citzenship' },
        { letter: 'B', text: 'citizenship' },
        { letter: 'C', text: 'citiznship' },
      ],
      correct: 'B',
    },
    {
      options: [
        { letter: 'A', text: 'potential' },
        { letter: 'B', text: 'potental' },
        { letter: 'C', text: 'potentail' },
      ],
      correct: 'A',
    },
  ],
  synonyms: [
    { prompt: 'thriving', answer: 'flourishing' },
    { prompt: 'awareness', answer: 'insight' },
    { prompt: 'soothing', answer: 'comforting' },
    { prompt: 'tenderness', answer: 'empathy' },
    { prompt: 'unruffled', answer: 'composed' },
    { prompt: 'accountability', answer: 'responsibility' },
    { prompt: 'breathtaking', answer: 'stunning' },
    { prompt: 'demanding', answer: 'challenging' },
    { prompt: 'influential', answer: 'powerful' },
    { prompt: 'determined', answer: 'unwavering' },
    { prompt: 'resilient', answer: 'adaptable' },
    { prompt: 'reliable', answer: 'dependable' },
    { prompt: 'blushed', answer: 'crimsoned' },
    { prompt: 'jovial', answer: 'cheerful' },
    { prompt: 'inclusion', answer: 'acceptance' },
    { prompt: 'collaboration', answer: 'partnership' },
    { prompt: 'rollicking', answer: 'lively' },
    { prompt: 'meddling', answer: 'interfering' },
    { prompt: 'sparkly', answer: 'glittering' },
    { prompt: 'flavoured', answer: 'seasoned' },
    { prompt: 'remarkable', answer: 'impressive' },
    { prompt: 'courteous', answer: 'respectful' },
    { prompt: 'lavish', answer: 'extravagant' },
    { prompt: 'persevering', answer: 'determined' },
    { prompt: 'persistent', answer: 'constant' },
    { prompt: 'frightened', answer: 'apprehensive' },
    { prompt: 'gorgeous', answer: 'attractive' },
    { prompt: 'nostalgic', answer: 'reflective' },
    { prompt: 'sluggish', answer: 'unhurried' },
    { prompt: 'fierce', answer: 'frightening' },
  ],
  crossword: {
    rows: 13,
    cols: 20,
    placements: [
      { word: 'BREATHTAKING', clue: 'stunning', dir: 'D', r: 0, c: 5, num: 1 },
      { word: 'UNRUFFLED', clue: 'composed', dir: 'D', r: 0, c: 9, num: 2 },
      { word: 'INFLUENTIAL', clue: 'powerful', dir: 'D', r: 0, c: 15, num: 3 },
      { word: 'INCLUSION', clue: 'acceptance', dir: 'D', r: 1, c: 7, num: 4 },
      { word: 'DEMANDING', clue: 'challenging', dir: 'A', r: 1, c: 11, num: 5 },
      { word: 'DETERMINED', clue: 'unwavering', dir: 'D', r: 1, c: 11, num: 5 },
      { word: 'RELIABLE', clue: 'dependable', dir: 'D', r: 2, c: 1, num: 6 },
      { word: 'ACCOUNTABILITY', clue: 'responsibility', dir: 'A', r: 3, c: 5, num: 7 },
      { word: 'BLUSHED', clue: 'crimsoned', dir: 'D', r: 3, c: 13, num: 8 },
      { word: 'TENDERNESS', clue: 'empathy', dir: 'D', r: 3, c: 17, num: 9 },
      { word: 'JOVIAL', clue: 'cheerful', dir: 'D', r: 6, c: 3, num: 10 },
      { word: 'RESILIENT', clue: 'adaptable', dir: 'A', r: 9, c: 0, num: 11 },
    ],
  },
};

export const SPELL_BEE_SETS: Record<'set1' | 'set2', SpellBeeSet> = {
  set1: SET_A,
  set2: SET_B,
};

export const SPELL_BEE_TOTAL_MARKS = 72;

export function getSpellBeeSet(id?: string): SpellBeeSet {
  return id === 'set2' ? SET_B : SET_A;
}

export interface CrosswordCell {
  letter: string;
  nums: number[];
}

export function buildCrosswordGrid(data: CrosswordData): (CrosswordCell | null)[][] {
  const grid: (CrosswordCell | null)[][] = Array.from({ length: data.rows }, () =>
    Array.from({ length: data.cols }, () => null),
  );
  data.placements.forEach((p) => {
    for (let i = 0; i < p.word.length; i++) {
      const r = p.dir === 'A' ? p.r : p.r + i;
      const c = p.dir === 'A' ? p.c + i : p.c;
      if (!grid[r][c]) {
        grid[r][c] = { letter: p.word[i], nums: [] };
      }
      if (i === 0) {
        grid[r][c]!.nums.push(p.num);
      }
    }
  });
  return grid;
}
