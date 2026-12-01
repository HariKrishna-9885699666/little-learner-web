import type { ImoCoreSection, ImoGrade, ImoQuestion, ImoSectionId } from '../../../types';

export interface ImoSectionMeta {
  id: ImoSectionId;
  title: string;
  subtitle: string;
  questionCount: number;
  marksPerQuestion: string;
  totalMarks: number;
}

export const IMO_GRADES: {
  grade: ImoGrade;
  label: string;
  implemented: boolean;
  totalQuestions: number;
  totalMarks: number;
  durationMins: number;
}[] = [
  { grade: 3, label: 'Grade 3', implemented: true, totalQuestions: 35, totalMarks: 40, durationMins: 60 },
  { grade: 4, label: 'Grade 4', implemented: false, totalQuestions: 35, totalMarks: 40, durationMins: 60 },
  { grade: 5, label: 'Grade 5', implemented: false, totalQuestions: 50, totalMarks: 60, durationMins: 60 },
  { grade: 6, label: 'Grade 6', implemented: false, totalQuestions: 50, totalMarks: 60, durationMins: 60 },
];

export const IMO_SECTION_META: Record<ImoSectionId, ImoSectionMeta> = {
  logicalReasoning: {
    id: 'logicalReasoning',
    title: 'Logical Reasoning',
    subtitle: 'Patterns, coding-decoding, alphabet, ranking, calendar & directions',
    questionCount: 10,
    marksPerQuestion: '1 mark each',
    totalMarks: 10,
  },
  mathematicalReasoning: {
    id: 'mathematicalReasoning',
    title: 'Mathematical Reasoning',
    subtitle: '4-digit numbers, operations, fractions, time, money, measurement & perimeter',
    questionCount: 10,
    marksPerQuestion: '1 mark each',
    totalMarks: 10,
  },
  everydayMathematics: {
    id: 'everydayMathematics',
    title: 'Everyday Mathematics',
    subtitle: 'Real-life Olympiad word problems on shopping, time, sharing & length',
    questionCount: 10,
    marksPerQuestion: '1 mark each',
    totalMarks: 10,
  },
  achievers: {
    id: 'achievers',
    title: 'Achievers Section (HOTS)',
    subtitle: 'Higher Order Thinking puzzles worth 2 marks each',
    questionCount: 5,
    marksPerQuestion: '2 marks each',
    totalMarks: 10,
  },
  fullMock: {
    id: 'fullMock',
    title: 'Full IMO Mock Paper',
    subtitle: 'All 4 sections combined just like the official SOF IMO Level 1 exam',
    questionCount: 35,
    marksPerQuestion: '1 & 2 marks',
    totalMarks: 40,
  },
  mistakeReview: {
    id: 'mistakeReview',
    title: 'Mistake Review',
    subtitle: 'Focused retry of questions missed in previous exams',
    questionCount: 0,
    marksPerQuestion: '1 & 2 marks',
    totalMarks: 0,
  },
};

export const IMO_GRADE_3_BANK: ImoQuestion[] = [
  // ==================== SECTION 1: LOGICAL REASONING (15 Q) ====================
  {
    id: 'g3-lr-1',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Patterns',
    marks: 1,
    prompt: 'What number comes next in the pattern?',
    visual: { kind: 'numberSeries', items: ['1', '2', '4', '7', '11', '?'] },
    options: ['14', '15', '16', '17'],
    correctIndex: 2,
    explanation: 'The difference increases by 1 each time: +1, +2, +3, +4, so next is +5. 11 + 5 = 16.',
  },
  {
    id: 'g3-lr-2',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Patterns',
    marks: 1,
    prompt: 'Which number comes next in this series?',
    visual: { kind: 'numberSeries', items: ['5', '10', '20', '40', '80', '?'] },
    options: ['120', '150', '160', '240'],
    correctIndex: 2,
    explanation: 'Each number is doubled (multiplied by 2). 80 × 2 = 160.',
  },
  {
    id: 'g3-lr-3',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Alphabet Test',
    marks: 1,
    prompt: 'Select the order of numbers so the letters form a meaningful English word.',
    visual: {
      kind: 'letterTiles',
      tiles: [
        { letter: 'D', num: 1 },
        { letter: 'G', num: 2 },
        { letter: 'I', num: 3 },
        { letter: 'E', num: 4 },
        { letter: 'U', num: 5 },
      ],
    },
    options: ['4, 3, 2, 1, 5', '2, 5, 3, 1, 4', '3, 5, 1, 2, 4', '2, 3, 1, 5, 4'],
    correctIndex: 1,
    explanation: '2(G), 5(U), 3(I), 1(D), 4(E) spells the word GUIDE.',
  },
  {
    id: 'g3-lr-4',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Calendar',
    marks: 1,
    prompt: 'If today is the third day after Monday, then what day will tomorrow be?',
    options: ['Wednesday', 'Thursday', 'Friday', 'Saturday'],
    correctIndex: 2,
    explanation:
      'Counting 3 days after Monday: Tuesday (1), Wednesday (2), Thursday (3). So today is Thursday, and tomorrow is Friday.',
  },
  {
    id: 'g3-lr-5',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Analogy',
    marks: 1,
    prompt: '2 is related to 6 and 4 is related to 12. In the same way, 7 is related to ___ .',
    visual: { kind: 'equationBox', parts: ['2 → 6', '4 → 12', '7 → ?'] },
    options: ['14', '18', '21', '28'],
    correctIndex: 2,
    explanation: 'Each number is multiplied by 3 (2 × 3 = 6, 4 × 3 = 12). So 7 × 3 = 21.',
  },
  {
    id: 'g3-lr-6',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Alphabet Test',
    marks: 1,
    prompt:
      'If the words Rain, Road, Rice, and Ring are arranged in dictionary order, which word will come third?',
    options: ['Rain', 'Rice', 'Ring', 'Road'],
    correctIndex: 2,
    explanation: 'In dictionary order: 1. Rain, 2. Rice, 3. Ring, 4. Road. The third word is Ring.',
  },
  {
    id: 'g3-lr-7',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Coding-Decoding',
    marks: 1,
    prompt: 'If OAK is written in code as PBL, how is DOG written in the same code?',
    visual: { kind: 'equationBox', parts: ['OAK', '→', 'PBL', '  |  ', 'DOG', '→', '?'] },
    options: ['CNF', 'EPH', 'GOD', 'EPI'],
    correctIndex: 1,
    explanation:
      'Each letter shifts 1 step forward in the alphabet (O→P, A→B, K→L). Applying the same rule: D→E, O→P, G→H gives EPH.',
  },
  {
    id: 'g3-lr-8',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Classification',
    marks: 1,
    prompt: 'Which word does NOT belong with the others?',
    options: ['Centimetre', 'Gram', 'Kilogram', 'Milligram'],
    correctIndex: 0,
    explanation: 'Gram, kilogram, and milligram are units of weight (mass), while centimetre is a unit of length.',
  },
  {
    id: 'g3-lr-9',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Ranking Test',
    marks: 1,
    prompt:
      'Ansh is taller than Omar. Alka is taller than Pari. Pari is taller than Asha. Omar is taller than Alka. Who is the tallest?',
    options: ['Asha', 'Omar', 'Alka', 'Ansh'],
    correctIndex: 3,
    explanation: 'Ordering from tallest to shortest: Ansh > Omar > Alka > Pari > Asha. Ansh is the tallest.',
  },
  {
    id: 'g3-lr-10',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Direction Sense',
    marks: 1,
    prompt:
      'Priya is walking South. She turns left, then turns right, and finally turns left. Which direction is she facing now?',
    visual: { kind: 'compass', startDir: 'S' },
    options: ['North', 'South', 'East', 'West'],
    correctIndex: 2,
    explanation:
      'Start facing South → turn left (East) → turn right (South) → turn left (East). Priya is facing East.',
  },
  {
    id: 'g3-lr-11',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Possible Combinations',
    marks: 1,
    prompt:
      'Aarav wants to pack 1 pen and 1 pencil from the choices shown below. How many different combinations can he make?',
    visual: {
      kind: 'combinations',
      groupA: [
        { label: 'Black Pen', color: '#1e2433' },
        { label: 'Blue Pen', color: '#4f6af5' },
        { label: 'Green Pen', color: '#2e9b78' },
        { label: 'Red Pen', color: '#e86f51' },
      ],
      groupB: ['★ Stars Pencil', '🦕 Dino Pencil', '🚗 Car Pencil'],
    },
    options: ['7', '10', '12', '16'],
    correctIndex: 2,
    explanation: 'For each of the 4 pens, there are 3 pencil choices. Total combinations = 4 × 3 = 12.',
  },
  {
    id: 'g3-lr-12',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Calendar',
    marks: 1,
    prompt: '17 October is a Friday. What day of the week is 24 October?',
    visual: { kind: 'calendarCard', month: 'October', highlightDay: 17, highlightWeekday: 'Friday', targetDay: 24 },
    options: ['Thursday', 'Friday', 'Saturday', 'Sunday'],
    correctIndex: 1,
    explanation: '24 − 17 = 7 days. Exactly 1 full week later falls on the same day: Friday.',
  },
  {
    id: 'g3-lr-13',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Repeating Patterns',
    marks: 1,
    prompt:
      'The shapes below keep repeating in the same order. How many Circles are there in the first 30 shapes?',
    visual: {
      kind: 'shapePattern',
      shapes: ['circle', 'square', 'triangle', 'circle', 'square', 'triangle'],
      repeatEllipsis: true,
    },
    options: ['8', '9', '10', '12'],
    correctIndex: 2,
    explanation: 'Every group of 3 shapes has 1 Circle. In 30 shapes there are 30 ÷ 3 = 10 groups, so 10 Circles.',
  },
  {
    id: 'g3-lr-14',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Coding-Decoding',
    marks: 1,
    prompt: 'In a code, every letter is replaced by the letter 2 places after it. How is CAT written?',
    visual: { kind: 'equationBox', parts: ['C (+2)', 'A (+2)', 'T (+2)', '→', '?'] },
    options: ['DBU', 'ECV', 'FDW', 'BZS'],
    correctIndex: 1,
    explanation: 'Move 2 letters forward: C → E, A → C, T → V. So CAT is coded as ECV.',
  },
  {
    id: 'g3-lr-15',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Ranking Test',
    marks: 1,
    prompt:
      'In a row of children, Meera is 6th from the left end and 8th from the right end. How many children are in the row?',
    visual: {
      kind: 'rankingLine',
      totalSlots: 13,
      highlightPos: 5,
      leftLabel: '6th from left',
      rightLabel: '8th from right',
      personName: 'Meera',
    },
    options: ['12', '13', '14', '15'],
    correctIndex: 1,
    explanation: 'Meera is counted twice if we add 6 + 8 = 14. Subtract 1 for Meera: 14 − 1 = 13 children.',
  },
  {
    id: 'g3-lr-16',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Counting Figures',
    marks: 1,
    prompt: 'How many squares are there altogether in the figure below?',
    visual: { kind: 'squarePyramid', rowCounts: [1, 3, 5, 7] },
    options: ['24', '26', '23', '25'],
    correctIndex: 2,
    explanation:
      '1×1 squares = 1 + 3 + 5 + 7 = 16. 2×2 squares = 2 (rows 2–3) + 4 (rows 3–4) = 6. 3×3 squares = 1 (center of rows 2–4). Total = 16 + 6 + 1 = 23 squares.',
  },
  {
    id: 'g3-lr-17',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Counting Figures',
    marks: 1,
    prompt: 'How many triangles are there altogether in the figure below?',
    visual: { kind: 'triangleFigure', splits: 4 },
    options: ['6', '8', '10', '12'],
    correctIndex: 2,
    explanation:
      'Count by size: 4 single triangles + 3 two-part triangles + 2 three-part triangles + 1 whole triangle = 10 triangles.',
  },
  {
    id: 'g3-lr-18',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Counting Cubes',
    marks: 1,
    prompt: 'Find the total number of unit cubes in the 3D stack shown below (including hidden cubes underneath).',
    visual: {
      kind: 'cubeStack',
      heights: [
        [3, 2, 1],
        [2, 1, 1],
        [1, 0, 0],
      ],
    },
    options: ['9', '10', '11', '12'],
    correctIndex: 2,
    explanation:
      'Count layer by layer from bottom to top: bottom layer has 7 cubes, middle layer has 3 cubes, top layer has 1 cube. Total = 7 + 3 + 1 = 11 cubes.',
  },
  {
    id: 'g3-lr-19',
    grade: 3,
    section: 'logicalReasoning',
    subtopic: 'Possible Combinations',
    marks: 1,
    prompt: 'Moving only from left to right along the roads shown, in how many different ways can the King reach the Fort?',
    visual: {
      kind: 'pathGraph',
      startLabel: 'King',
      endLabel: 'Fort',
      midLabels: ['A', 'B', 'C', 'D', 'E'],
      edges: [
        [0, 1],
        [0, 2],
        [0, 3],
        [1, 4],
        [1, 5],
        [2, 4],
        [2, 5],
        [3, 5],
        [4, 6],
        [5, 6],
      ],
    },
    options: ['3', '4', '5', '7'],
    correctIndex: 2,
    explanation:
      'Trace every left-to-right route: (1) King→A→D→Fort, (2) King→A→E→Fort, (3) King→B→D→Fort, (4) King→B→E→Fort, (5) King→C→E→Fort. Total = 5 ways.',
  },

  // ==================== SECTION 2: MATHEMATICAL REASONING (15 Q) ====================
  {
    id: 'g3-mr-1',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: '4-Digit Numbers',
    marks: 1,
    prompt: 'What is the place value of the highlighted digit 7 in the number 6,742?',
    visual: { kind: 'placeValue', digits: ['6', '7', '4', '2'], highlightIndex: 1 },
    options: ['7', '70', '700', '7,000'],
    correctIndex: 2,
    explanation: 'In 6,742, the digit 7 is in the hundreds place, so its place value is 7 × 100 = 700.',
  },
  {
    id: 'g3-mr-2',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Computation',
    marks: 1,
    prompt: 'Find the missing number in the box below.',
    visual: { kind: 'equationBox', parts: ['1242 ÷ 3', '=', '☐', '÷ 8'] },
    options: ['3,213', '3,312', '4,132', '1,292'],
    correctIndex: 1,
    explanation: 'First divide: 1242 ÷ 3 = 414. Now ___ ÷ 8 = 414, so ___ = 414 × 8 = 3,312.',
  },
  {
    id: 'g3-mr-3',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Comparison',
    marks: 1,
    prompt: 'The difference between 5,038 and 512 is _____ the product of 453 and 8.',
    visual: { kind: 'equationBox', parts: ['5,038 − 512', '☐', '453 × 8'] },
    options: ['Greater than', 'Less than', 'Equal to', 'Cannot be determined'],
    correctIndex: 0,
    explanation: '5,038 − 512 = 4,526. Product: 453 × 8 = 3,624. Since 4,526 > 3,624, it is Greater than.',
  },
  {
    id: 'g3-mr-4',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Geometry',
    marks: 1,
    prompt:
      'Find the total length of the boundary (perimeter) of the rectangular garden shown below.',
    visual: { kind: 'rectangle', lengthLabel: '12 m', breadthLabel: '7 m' },
    options: ['19 m', '36 m', '38 m', '84 m'],
    correctIndex: 2,
    explanation: 'Perimeter of a rectangle = 2 × (length + breadth) = 2 × (12 + 7) = 2 × 19 = 38 m.',
  },
  {
    id: 'g3-mr-5',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: '4-Digit Numbers',
    marks: 1,
    prompt: 'Which is the smallest 4-digit number that can be formed using the digits shown once each?',
    visual: { kind: 'numberSeries', items: ['6', '0', '9', '2'] },
    options: ['0269', '2069', '2096', '2609'],
    correctIndex: 1,
    explanation: 'A 4-digit number cannot start with 0. Put the smallest non-zero digit (2) first, then 0, 6, 9 → 2069.',
  },
  {
    id: 'g3-mr-6',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Fractions',
    marks: 1,
    prompt: 'A chocolate bar has 12 equal squares. Riya eats the 5 shaded squares. What fraction of the bar is LEFT?',
    visual: { kind: 'fractionBar', rows: 2, cols: 6, shaded: 5, label: 'Shaded = eaten (5 of 12)' },
    options: ['5/12', '7/12', '5/7', '6/12'],
    correctIndex: 1,
    explanation: 'Squares left = 12 − 5 = 7 out of 12 equal squares, which is 7/12.',
  },
  {
    id: 'g3-mr-7',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Time',
    marks: 1,
    prompt: 'How many minutes are there in 3 hours 25 minutes?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '⏱️', title: 'Hours', value: '3 hrs' },
        { emoji: '➕', title: 'Extra', value: '25 min' },
        { emoji: '❓', title: 'Total', value: '? min', accent: 'var(--primary)' },
      ],
    },
    options: ['185 minutes', '195 minutes', '205 minutes', '215 minutes'],
    correctIndex: 2,
    explanation: '1 hour = 60 minutes. 3 hours = 3 × 60 = 180 minutes. 180 + 25 = 205 minutes.',
  },
  {
    id: 'g3-mr-8',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Money',
    marks: 1,
    prompt: 'How many 50-paise coins make ₹14?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '🪙', title: 'Coin value', value: '50 paise' },
        { emoji: '💵', title: 'Target amount', value: '₹14', accent: 'var(--primary)' },
      ],
    },
    options: ['14', '24', '28', '30'],
    correctIndex: 2,
    explanation: 'Two 50-paise coins make ₹1. For ₹14, you need 14 × 2 = 28 coins.',
  },
  {
    id: 'g3-mr-9',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Measurement',
    marks: 1,
    prompt: 'Convert 4 km 350 m into metres.',
    visual: { kind: 'equationBox', parts: ['4 km 350 m', '=', '☐', 'm'] },
    options: ['435 m', '4,035 m', '4,350 m', '43,500 m'],
    correctIndex: 2,
    explanation: '1 km = 1,000 m. So 4 km = 4,000 m. Adding 350 m gives 4,350 m.',
  },
  {
    id: 'g3-mr-10',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Number Sense',
    marks: 1,
    prompt: 'Which of the following statements is INCORRECT?',
    options: [
      '88 + 14 = Even number',
      '71 − 1 = Odd number',
      '46 + 24 = Even number',
      '15 + 15 = Even number',
    ],
    correctIndex: 1,
    explanation: '71 − 1 = 70, which is an EVEN number, not an odd number. So option B is incorrect.',
  },
  {
    id: 'g3-mr-11',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Number Names',
    marks: 1,
    prompt: 'Which numeral represents "Eight thousand four hundred and nine"?',
    visual: { kind: 'placeValue', digits: ['?', '?', '?', '?'] },
    options: ['8,490', '8,049', '8,409', '8,904'],
    correctIndex: 2,
    explanation: 'Eight thousand = 8,000, four hundred = 400, nine = 9. Together: 8,000 + 400 + 9 = 8,409.',
  },
  {
    id: 'g3-mr-12',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Fractions',
    marks: 1,
    prompt: 'Find the sum of the two shaded fractions shown below.',
    visual: { kind: 'equationBox', parts: ['3/9', '+', '4/9', '=', '☐'] },
    options: ['7/18', '7/9', '1/9', '12/9'],
    correctIndex: 1,
    explanation: 'When denominators are the same, add the numerators: (3 + 4)/9 = 7/9.',
  },
  {
    id: 'g3-mr-13',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Weight',
    marks: 1,
    prompt: 'What is the total weight of the two parcels shown below?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '📦', title: 'Parcel A', value: '2 kg 450 g' },
        { emoji: '📦', title: 'Parcel B', value: '1 kg 750 g' },
      ],
    },
    options: ['3 kg 200 g', '4 kg 100 g', '4 kg 200 g', '3 kg 900 g'],
    correctIndex: 2,
    explanation: '450 g + 750 g = 1,200 g = 1 kg 200 g. Add to 2 kg + 1 kg = 3 kg → 4 kg 200 g.',
  },
  {
    id: 'g3-mr-14',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Division',
    marks: 1,
    prompt: 'When 95 is divided by 7, what is the remainder?',
    visual: { kind: 'equationBox', parts: ['95 ÷ 7', '→', 'Remainder = ?'] },
    options: ['3', '4', '5', '6'],
    correctIndex: 1,
    explanation: '7 × 13 = 91. Subtracting 95 − 91 gives a remainder of 4.',
  },
  {
    id: 'g3-mr-15',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Geometry',
    marks: 1,
    prompt: 'How many vertices (corners) does the cube shown below have?',
    visual: { kind: 'cube', highlightVertices: true },
    options: ['4', '6', '8', '12'],
    correctIndex: 2,
    explanation: 'A cube has 6 faces, 12 edges, and 8 vertices (4 corners on top and 4 on the bottom).',
  },
  {
    id: 'g3-mr-16',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Perimeter',
    marks: 1,
    prompt: 'Find the total length of the boundary (perimeter) of the given figure (not drawn to scale).',
    visual: {
      kind: 'steppedPolygon',
      points: [
        [44, 24],
        [196, 24],
        [196, 76],
        [136, 76],
        [136, 128],
        [44, 128],
      ],
      edgeLabels: [
        { x: 120, y: 16, text: '10 cm' },
        { x: 218, y: 54, text: '4 cm' },
        { x: 168, y: 93, text: '4 cm' },
        { x: 156, y: 110, text: '4 cm' },
        { x: 90, y: 145, text: '6 cm' },
        { x: 22, y: 80, text: '8 cm' },
      ],
    },
    options: ['32 cm', '34 cm', '36 cm', '38 cm'],
    correctIndex: 2,
    explanation: 'Add all six boundary sides: 10 + 4 + 4 + 4 + 6 + 8 = 36 cm.',
  },
  {
    id: 'g3-mr-17',
    grade: 3,
    section: 'mathematicalReasoning',
    subtopic: 'Number Bond',
    marks: 1,
    prompt: 'Study the given number bond carefully. Every branch equals the center number 18. Find the value of P + Q.',
    visual: { kind: 'numberBond', center: '18', branches: ['2 × 9', '3 × P', 'Q × 1'] },
    options: ['30', '18', '28', '24'],
    correctIndex: 3,
    explanation: '3 × P = 18 gives P = 6. Q × 1 = 18 gives Q = 18. Therefore P + Q = 6 + 18 = 24.',
  },

  // ==================== SECTION 3: EVERYDAY MATHEMATICS (15 Q) ====================
  {
    id: 'g3-em-1',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Money',
    marks: 1,
    prompt:
      'Ashima bought 2 sarees and 1 pair of sandals from the market. How much total amount does she need to pay, if the prices are as shown below?',
    visual: {
      kind: 'priceTags',
      items: [
        { emoji: '🥻', name: '1 Saree', price: '₹720', qty: 'Buys 2' },
        { emoji: '👡', name: '1 Pair Sandals', price: '₹415', qty: 'Buys 1' },
      ],
    },
    options: ['₹1,135', '₹1,530', '₹1,855', '₹1,760'],
    correctIndex: 2,
    explanation: 'Cost of 2 sarees = 2 × ₹720 = ₹1,440. Add sandals: ₹1,440 + ₹415 = ₹1,855.',
  },
  {
    id: 'g3-em-2',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Addition',
    marks: 1,
    prompt:
      'Priti is learning sign language. She learned 78 signs in the first 2 months and 112 signs in the next 3 months. How many signs did she learn in all?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '🤟', title: 'First 2 months', value: '78 signs' },
        { emoji: '🤟', title: 'Next 3 months', value: '112 signs' },
      ],
    },
    options: ['170', '180', '190', '195'],
    correctIndex: 2,
    explanation: 'Total signs learned = 78 + 112 = 190 signs.',
  },
  {
    id: 'g3-em-3',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Time',
    marks: 1,
    prompt:
      'In Meeku’s school, lunch time starts and ends at the times shown on the clocks. What is the duration of lunch time?',
    visual: {
      kind: 'clock',
      hours: 12,
      minutes: 15,
      label: 'Start: 12:15 p.m.',
      second: { hours: 1, minutes: 20, label: 'End: 1:20 p.m.' },
    },
    options: ['1 hr 15 min', '1 hr 5 min', '1 hr 20 min', '55 min'],
    correctIndex: 1,
    explanation: 'From 12:15 p.m. to 1:15 p.m. is 1 hour. From 1:15 p.m. to 1:20 p.m. is 5 minutes. Total = 1 hr 5 min.',
  },
  {
    id: 'g3-em-4',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Money',
    marks: 1,
    prompt:
      'Sita buys 3 notebooks at ₹25 each. She pays with a ₹100 note. How much change does she get back?',
    visual: {
      kind: 'priceTags',
      items: [
        { emoji: '📓', name: 'Notebook', price: '₹25', qty: 'Buys 3' },
        { emoji: '💵', name: 'Paid with', price: '₹100' },
      ],
    },
    options: ['₹15', '₹25', '₹35', '₹75'],
    correctIndex: 1,
    explanation: 'Cost of 3 notebooks = 3 × ₹25 = ₹75. Change from ₹100 = ₹100 − ₹75 = ₹25.',
  },
  {
    id: 'g3-em-5',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Division',
    marks: 1,
    prompt:
      'A baker packs 144 cupcakes equally into 8 boxes. How many cupcakes are in each box?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '🧁', title: 'Total cupcakes', value: '144' },
        { emoji: '📦', title: 'Equal boxes', value: '8 boxes' },
        { emoji: '❓', title: 'Per box', value: '? cupcakes', accent: 'var(--primary)' },
      ],
    },
    options: ['16', '18', '19', '22'],
    correctIndex: 1,
    explanation: 'Divide 144 by 8: 8 × 18 = 144, so each box has 18 cupcakes.',
  },
  {
    id: 'g3-em-6',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Length',
    marks: 1,
    prompt:
      'A ribbon is 6 m long. Maya cuts off 2 m 35 cm to wrap a gift. How much ribbon is left?',
    visual: { kind: 'rulerCut', totalLabel: '6 m', cutLabel: '2 m 35 cm', cutRatio: 0.39 },
    options: ['3 m 65 cm', '3 m 75 cm', '4 m 35 cm', '4 m 65 cm'],
    correctIndex: 0,
    explanation: '6 m = 600 cm, and 2 m 35 cm = 235 cm. 600 − 235 = 365 cm = 3 m 65 cm.',
  },
  {
    id: 'g3-em-7',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Multiplication',
    marks: 1,
    prompt:
      'A school library has 16 shelves, and each shelf holds 24 books. How many books are there in total?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '🗄️', title: 'Shelves', value: '16' },
        { emoji: '📚', title: 'Books per shelf', value: '24' },
      ],
    },
    options: ['364', '384', '394', '404'],
    correctIndex: 1,
    explanation: 'Multiply 16 × 24: (10 × 24) + (6 × 24) = 240 + 144 = 384 books.',
  },
  {
    id: 'g3-em-8',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Capacity',
    marks: 1,
    prompt:
      'A water jug holds 2 litres of water. Rohan pours out 750 ml into glasses. How much water is left in the jug?',
    visual: {
      kind: 'containers',
      items: [
        { title: 'Full Jug', subtitle: '2 litres', fillPct: 100, color: '#4f6af5' },
        { title: 'Poured out', subtitle: '750 ml', fillPct: 38, color: '#e86f51' },
      ],
    },
    options: ['1 L 150 ml', '1 L 250 ml', '1 L 350 ml', '1 L 750 ml'],
    correctIndex: 1,
    explanation: '2 litres = 2,000 ml. Remaining water = 2,000 − 750 = 1,250 ml = 1 L 250 ml.',
  },
  {
    id: 'g3-em-9',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Time',
    marks: 1,
    prompt:
      'A train leaves the station at the time shown and reaches its destination 2 hours 35 minutes later. At what time does it arrive?',
    visual: { kind: 'clock', hours: 9, minutes: 40, label: 'Departure: 9:40 a.m.' },
    options: ['11:15 a.m.', '12:05 p.m.', '12:15 p.m.', '12:25 p.m.'],
    correctIndex: 2,
    explanation: '9:40 a.m. + 2 hours = 11:40 a.m. Adding 20 min reaches 12:00 p.m., plus 15 more min = 12:15 p.m.',
  },
  {
    id: 'g3-em-10',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Subtraction',
    marks: 1,
    prompt:
      'A stadium has 4,500 seats. On Sunday, 3,675 people came to watch a match. How many seats were empty?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '🏟️', title: 'Total seats', value: '4,500' },
        { emoji: '👥', title: 'Occupied', value: '3,675' },
        { emoji: '💺', title: 'Empty', value: '?', accent: 'var(--primary)' },
      ],
    },
    options: ['825', '835', '925', '975'],
    correctIndex: 0,
    explanation: 'Empty seats = 4,500 − 3,675 = 825.',
  },
  {
    id: 'g3-em-11',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Weight',
    marks: 1,
    prompt:
      'A basket of apples weighs 3 kg 200 g. The empty basket weighs 450 g. What is the weight of the apples alone?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '🧺', title: 'Basket + Apples', value: '3 kg 200 g' },
        { emoji: '⚖️', title: 'Empty basket', value: '450 g' },
        { emoji: '🍎', title: 'Apples only', value: '?', accent: 'var(--primary)' },
      ],
    },
    options: ['2 kg 650 g', '2 kg 750 g', '2 kg 850 g', '3 kg 650 g'],
    correctIndex: 1,
    explanation: '3,200 g − 450 g = 2,750 g = 2 kg 750 g.',
  },
  {
    id: 'g3-em-12',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Calendar',
    marks: 1,
    prompt: 'Kabir practices piano for 25 minutes every day. How many minutes does he practice in 1 week?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '🎹', title: 'Per day', value: '25 min' },
        { emoji: '📅', title: '1 Week', value: '7 days' },
      ],
    },
    options: ['150 minutes', '165 minutes', '175 minutes', '200 minutes'],
    correctIndex: 2,
    explanation: '1 week = 7 days. 25 × 7 = 175 minutes.',
  },
  {
    id: 'g3-em-13',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Fractions',
    marks: 1,
    prompt:
      'A pizza is cut into 8 equal slices. Dev eats 3 slices and his sister eats 2 slices (shaded below). What fraction of the pizza is left?',
    visual: { kind: 'fractionPie', slices: 8, shaded: 5, label: '5 of 8 slices eaten' },
    options: ['3/8', '5/8', '2/8', '4/8'],
    correctIndex: 0,
    explanation: 'Slices eaten = 3 + 2 = 5. Slices left = 8 − 5 = 3, which is 3/8 of the pizza.',
  },
  {
    id: 'g3-em-14',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Money',
    marks: 1,
    prompt:
      'A toy car costs ₹185 and a board game costs ₹340. If Leo has ₹500, how much MORE money does he need to buy both?',
    visual: {
      kind: 'priceTags',
      items: [
        { emoji: '🚗', name: 'Toy Car', price: '₹185' },
        { emoji: '🎲', name: 'Board Game', price: '₹340' },
        { emoji: '👛', name: 'Leo has', price: '₹500' },
      ],
    },
    options: ['₹15', '₹25', '₹35', '₹45'],
    correctIndex: 1,
    explanation: 'Total cost = ₹185 + ₹340 = ₹525. Extra money needed = ₹525 − ₹500 = ₹25.',
  },
  {
    id: 'g3-em-15',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: 'Division',
    marks: 1,
    prompt:
      'There are 52 students going on a picnic. Each van can seat 8 students. What is the minimum number of vans needed so every student gets a seat?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '🎒', title: 'Students', value: '52' },
        { emoji: '🚐', title: 'Seats per van', value: '8' },
      ],
    },
    options: ['6', '7', '8', '5'],
    correctIndex: 1,
    explanation: '52 ÷ 8 = 6 vans with 4 students left over. Those 4 students need 1 more van, so 6 + 1 = 7 vans.',
  },
  {
    id: 'g3-em-16',
    grade: 3,
    section: 'everydayMathematics',
    subtopic: '4-Digit Numbers',
    marks: 1,
    prompt:
      'Sohan has two baskets full of number tokens as shown below. He likes the tokens in the Red basket. Which 4-digit number can be formed using ONLY the digits in the Red basket?',
    visual: {
      kind: 'tokenBaskets',
      baskets: [
        { title: 'Red Basket', color: '#dc2626', tokens: [6, 5, 2, 9] },
        { title: 'Blue Basket', color: '#2563eb', tokens: [8, 4, 1, 7] },
      ],
    },
    options: ['8,763', '6,529', '7,563', '6,958'],
    correctIndex: 1,
    explanation: 'The Red basket contains only the digits 6, 5, 2, and 9. Among the options, only 6,529 uses exclusively those digits.',
  },

  // ==================== SECTION 4: ACHIEVERS SECTION — HOTS (10 Q, 2 MARKS EACH) ====================
  {
    id: 'g3-ach-1',
    grade: 3,
    section: 'achievers',
    subtopic: 'Capacity HOTS',
    marks: 2,
    prompt:
      'A barrel already has 4 litres of milk in it. Milk from 5 containers of Type-P and 7 containers of Type-Q is poured in to fill it completely. What is the capacity of the barrel?',
    visual: {
      kind: 'containers',
      items: [
        { title: 'Barrel', subtitle: '4 L inside', fillPct: 22, color: '#6b82ff' },
        { title: 'Type-P (×5)', subtitle: '7 L each', fillPct: 85, color: '#2e9b78' },
        { title: 'Type-Q (×7)', subtitle: '4 L each', fillPct: 55, color: '#e86f51' },
      ],
    },
    options: ['52 litres', '63 litres', '65 litres', '67 litres'],
    correctIndex: 3,
    explanation:
      'Type-P milk = 5 × 7 = 35 L. Type-Q milk = 7 × 4 = 28 L. Total capacity = 4 + 35 + 28 = 67 litres.',
  },
  {
    id: 'g3-ach-2',
    grade: 3,
    section: 'achievers',
    subtopic: 'Symbol Puzzle',
    marks: 2,
    prompt: 'Study the equations below and find the value of ● × ● .',
    visual: {
      kind: 'symbolEquation',
      lines: ['★ + ★ + ★ = 27', '★ + ● = 16', '● × ● = ?'],
    },
    options: ['36', '49', '64', '81'],
    correctIndex: 1,
    explanation: '3 × ★ = 27, so ★ = 9. Then 9 + ● = 16, so ● = 7. Therefore ● × ● = 7 × 7 = 49.',
  },
  {
    id: 'g3-ach-3',
    grade: 3,
    section: 'achievers',
    subtopic: 'Number Puzzle',
    marks: 2,
    prompt:
      'I am a 4-digit number. My thousands digit is 5. My hundreds digit is 2 less than my thousands digit. My tens digit is double my hundreds digit. My ones digit is 1 more than my tens digit. What number am I?',
    options: ['5,367', '5,763', '5,365', '5,245'],
    correctIndex: 0,
    explanation:
      'Thousands = 5. Hundreds = 5 − 2 = 3. Tens = 2 × 3 = 6. Ones = 6 + 1 = 7. The number is 5,367.',
  },
  {
    id: 'g3-ach-4',
    grade: 3,
    section: 'achievers',
    subtopic: 'Weight Balance',
    marks: 2,
    prompt:
      '1 watermelon balances 4 mangoes as shown. Each mango weighs 300 g. What is the total weight of 2 watermelons and 3 mangoes?',
    visual: {
      kind: 'balance',
      leftLabel: 'Watermelon',
      leftCount: 1,
      rightLabel: 'Mangoes (300 g each)',
      rightCount: 4,
    },
    options: ['2 kg 700 g', '3 kg 100 g', '3 kg 300 g', '3 kg 600 g'],
    correctIndex: 2,
    explanation:
      '1 watermelon = 4 × 300 g = 1,200 g. 2 watermelons = 2,400 g. 3 mangoes = 3 × 300 g = 900 g. Total = 2,400 + 900 = 3,300 g = 3 kg 300 g.',
  },
  {
    id: 'g3-ach-5',
    grade: 3,
    section: 'achievers',
    subtopic: 'Logical Deduction',
    marks: 2,
    prompt:
      'Five friends ran a race. Ira finished immediately ahead of Vijay. Hema finished immediately ahead of Nidhi. Ira finished ahead of Hema, and Eshan finished last. Who finished third?',
    options: ['Vijay', 'Hema', 'Ira', 'Nidhi'],
    correctIndex: 1,
    explanation:
      'Pairs are (Ira, Vijay) and (Hema, Nidhi), with Ira ahead of Hema and Eshan 5th. Order: 1. Ira, 2. Vijay, 3. Hema, 4. Nidhi, 5. Eshan. Hema finished third.',
  },
  {
    id: 'g3-ach-6',
    grade: 3,
    section: 'achievers',
    subtopic: 'Fractions HOTS',
    marks: 2,
    prompt:
      'Look at the 20-box grid below with 12 boxes shaded. If 1 MORE box is shaded, what fraction of the grid will remain UNSHADED?',
    visual: { kind: 'fractionBar', rows: 4, cols: 5, shaded: 12, label: '12 of 20 boxes currently shaded' },
    options: ['13/20', '7/20', '8/20', '9/20'],
    correctIndex: 1,
    explanation:
      'After shading 1 more box, shaded boxes = 12 + 1 = 13. Unshaded boxes = 20 − 13 = 7. Unshaded fraction = 7/20.',
  },
  {
    id: 'g3-ach-7',
    grade: 3,
    section: 'achievers',
    subtopic: 'Missing Digits',
    marks: 2,
    prompt:
      'In the column addition below, P and Q are single digits. What is the value of P + Q?',
    visual: { kind: 'columnMath', top: '3 P 6', bottom: '2 4 Q', operator: '+', result: '6 2 1' },
    options: ['10', '11', '12', '13'],
    correctIndex: 2,
    explanation:
      'Ones place: 6 + Q ends in 1, so Q = 5 (6 + 5 = 11, carry 1). Tens place: 1 + P + 4 = 12 (so 2 with carry 1 to 3 + 2 + 1 = 6), giving P = 7. Thus P + Q = 7 + 5 = 12.',
  },
  {
    id: 'g3-ach-8',
    grade: 3,
    section: 'achievers',
    subtopic: 'Multi-step Money',
    marks: 2,
    prompt:
      'A pencil costs ₹8 and a pen costs 3 times as much as a pencil. Rohan buys 4 pens and 5 pencils. How much does he spend in total?',
    visual: {
      kind: 'priceTags',
      items: [
        { emoji: '✏️', name: '1 Pencil', price: '₹8', qty: 'Buys 5' },
        { emoji: '🖊️', name: '1 Pen', price: '3 × ₹8', qty: 'Buys 4' },
      ],
    },
    options: ['₹116', '₹126', '₹136', '₹146'],
    correctIndex: 2,
    explanation:
      '1 pen = 3 × ₹8 = ₹24. 4 pens = 4 × ₹24 = ₹96. 5 pencils = 5 × ₹8 = ₹40. Total = ₹96 + ₹40 = ₹136.',
  },
  {
    id: 'g3-ach-9',
    grade: 3,
    section: 'achievers',
    subtopic: 'Time & Distance',
    marks: 2,
    prompt:
      'Route P from Akshita’s house to school is 1 km 450 m. Route Q is 1,214 m. Which route is shorter and by how much?',
    visual: { kind: 'routeMap', routeALabel: 'Route P: 1 km 450 m', routeBLabel: 'Route Q: 1,214 m' },
    options: ['Route P by 236 m', 'Route Q by 236 m', 'Route Q by 230 m', 'Route P by 230 m'],
    correctIndex: 1,
    explanation: 'Route P = 1,450 m. Route Q = 1,214 m. Difference = 1,450 − 1,214 = 236 m. Route Q is shorter by 236 m.',
  },
  {
    id: 'g3-ach-10',
    grade: 3,
    section: 'achievers',
    subtopic: 'Farmyard Puzzle',
    marks: 2,
    prompt:
      'In a small farmyard there are only ducks (2 legs each) and cows (4 legs each). There are 10 animals in total and 28 legs altogether. How many cows are there?',
    visual: {
      kind: 'infoCards',
      cards: [
        { emoji: '🦆', title: 'Duck', value: '2 legs' },
        { emoji: '🐄', title: 'Cow', value: '4 legs' },
        { emoji: '🐾', title: 'Total', value: '10 animals · 28 legs', accent: 'var(--primary)' },
      ],
    },
    options: ['3', '4', '5', '6'],
    correctIndex: 1,
    explanation:
      'If all 10 animals were ducks, there would be 10 × 2 = 20 legs. Extra legs = 28 − 20 = 8. Each cow adds 2 extra legs, so cows = 8 ÷ 2 = 4 (and 6 ducks: 4×4 + 6×2 = 16 + 12 = 28).',
  },
  {
    id: 'g3-ach-11',
    grade: 3,
    section: 'achievers',
    subtopic: 'Speed & Distance',
    marks: 2,
    prompt:
      'A truck, which is 20 m long, takes 22 s to travel completely across a bridge that is 420 m long. Find the speed of the truck.',
    visual: { kind: 'bridgeVehicle', vehicleLabel: '20 m', bridgeLabel: '420 m' },
    options: ['10 m/s', '15 m/s', '30 m/s', '20 m/s'],
    correctIndex: 3,
    explanation:
      'Total distance covered = bridge length + truck length = 420 m + 20 m = 440 m. Speed = Distance ÷ Time = 440 ÷ 22 = 20 m/s.',
  },
];

const QUESTION_HINTS: Record<string, string> = {
  'g3-lr-1': 'Find the jump between each pair of neighbours (1→2, 2→4, 4→7, 7→11). Notice how the jump grows by 1 each step.',
  'g3-lr-2': 'Compare each number with the one before it: how do you get from 5 to 10, and from 10 to 20? Repeat that rule on 80.',
  'g3-lr-3': 'Try matching the letter tiles to each option in order and read the 5-letter word aloud to see which one is a real word.',
  'g3-lr-4': 'Step 1: Count 3 days forward from Monday to find what day today is. Step 2: Move 1 more day forward for tomorrow.',
  'g3-lr-5': 'Check what you multiply 2 by to get 6, and check if the same multiplier turns 4 into 12. Apply it to 7.',
  'g3-lr-6': 'All four words start with R. Compare their second letters (a, i, o) first, and for ties compare the third letter.',
  'g3-lr-7': 'Compare OAK and PBL letter by letter: O→P, A→B, K→L. Apply that exact same shift to D, O, and G.',
  'g3-lr-8': 'Group the units by what they measure (length vs. weight). Three of them measure the same thing.',
  'g3-lr-9': 'Write each clue with a > sign (e.g., Ansh > Omar) and link them into one chain from tallest to shortest.',
  'g3-lr-10': 'Use the compass: imagine standing facing South. Remember that turning left then right cancels out—only the last turn changes where you face.',
  'g3-lr-11': 'For each 1 pen, count how many different pencils can go with it. Multiply the number of pens by the number of pencils.',
  'g3-lr-12': 'Subtract 17 from 24 to find how many days later it is. Every 7 days brings you back to the exact same weekday.',
  'g3-lr-13': 'Find the length of one repeating block (Circle, Square, Triangle). Divide 30 by the block length to see how many full blocks fit.',
  'g3-lr-14': 'Write the alphabet A–Z on your rough pad. For each letter of CAT, jump 2 letters forward.',
  'g3-lr-15': 'Add 6 and 8 together, then remember Meera was counted in both groups—so subtract 1 so she is counted only once.',
  'g3-lr-16': 'Step 1: Count all 1×1 small squares row by row (1 + 3 + 5 + 7). Step 2: Count 2×2 squares (made of 4 small squares). Step 3: Check for any 3×3 square in the middle, then add them all.',
  'g3-lr-17': 'Count by size: first the 1-part triangles, then triangles made by joining 2 adjacent parts, then 3 parts, then all 4 parts together.',
  'g3-lr-18': 'Count layer by layer from the bottom up! Remember that tall columns hide cubes underneath them on the lower layers.',
  'g3-lr-19': 'List every left-to-right route systematically: first all routes starting with King→A, then King→B, then King→C.',
  'g3-mr-1': 'Write 6,742 in a place-value chart (Thousands, Hundreds, Tens, Ones) and see which column the digit 7 sits in.',
  'g3-mr-2': 'Step 1: Divide 1,242 by 3 to find the value of the left side. Step 2: Multiply that result by 8 to find the missing number.',
  'g3-mr-3': 'Calculate both sides separately on your rough pad: first find 5,038 − 512, then find 453 × 8, and compare the two results.',
  'g3-mr-4': 'Perimeter is the distance all the way around all 4 sides: add length + breadth + length + breadth.',
  'g3-mr-5': 'A 4-digit number cannot start with 0. Put the smallest non-zero digit in the thousands place, then arrange the remaining digits from smallest to largest.',
  'g3-mr-6': 'Read carefully: the question asks for the fraction LEFT, not eaten. Subtract the 5 shaded squares from 12 first.',
  'g3-mr-7': 'Remember 1 hour = 60 minutes. Multiply 3 × 60 first, then add the extra 25 minutes.',
  'g3-mr-8': 'Think: how many 50-paise coins make ₹1? Multiply that number by 14.',
  'g3-mr-9': 'Remember 1 km = 1,000 m. Convert 4 km to metres first, then add 350 m.',
  'g3-mr-10': 'Compute each option and check whether the result ends in an even digit (0, 2, 4, 6, 8) or an odd digit (1, 3, 5, 7, 9).',
  'g3-mr-11': 'Break the words into place values: 8 thousands + 4 hundreds + 0 tens + 9 ones. Watch out for the zero in the tens place!',
  'g3-mr-12': 'When two fractions have the same bottom number (denominator), keep the bottom number the same and only add the top numbers.',
  'g3-mr-13': 'Add the grams first (450 g + 750 g). Since 1,000 g = 1 kg, carry any full kilogram over to the kg total.',
  'g3-mr-14': 'Find the largest multiple of 7 that is less than or equal to 95, then subtract it from 95 to get the remainder.',
  'g3-mr-15': 'Count the highlighted corner dots on the top face of the cube, then add the matching corner dots on the bottom face.',
  'g3-mr-16': 'Walk all the way around the outside edge of the shape, crossing off each side length as you add it so you do not miss or double-count any side.',
  'g3-mr-17': 'Each branch multiplies to 18. First solve 3 × P = 18 to find P, then solve Q × 1 = 18 to find Q, and finally add P + Q.',
  'g3-em-1': 'Step 1: Find the cost of 2 sarees (2 × ₹720). Step 2: Add the cost of the sandals (₹415).',
  'g3-em-2': 'The phrase "in all" means combine both groups: add 78 and 112 carefully.',
  'g3-em-3': 'Jump 1 full hour from 12:15 p.m. to 1:15 p.m., then count how many extra minutes it takes to reach 1:20 p.m.',
  'g3-em-4': 'Step 1: Multiply 3 × ₹25 to find the total bill. Step 2: Subtract the bill from ₹100 to get the change.',
  'g3-em-5': 'Sharing 144 cupcakes equally among 8 boxes means division: compute 144 ÷ 8.',
  'g3-em-6': 'Convert both lengths into centimetres (1 m = 100 cm): 6 m = 600 cm and 2 m 35 cm = 235 cm. Now subtract.',
  'g3-em-7': 'Multiply 16 × 24. Tip: split 16 into 10 + 6, compute 10 × 24 and 6 × 24, then add them.',
  'g3-em-8': 'Convert 2 litres into millilitres first (1 L = 1,000 ml), then subtract 750 ml.',
  'g3-em-9': 'First add 2 hours to 9:40 a.m. Then split 35 minutes into 20 minutes (to reach 12:00 p.m.) plus the remaining minutes.',
  'g3-em-10': 'Subtract the number of occupied seats (3,675) from the total seats (4,500), borrowing carefully across the zeros.',
  'g3-em-11': 'Convert 3 kg 200 g into grams (3,200 g), then subtract the empty basket weight (450 g).',
  'g3-em-12': 'How many days are in 1 week? Multiply 25 minutes by that number of days.',
  'g3-em-13': 'First add the slices eaten (3 + 2). Subtract that from 8 to find how many slices are left out of 8.',
  'g3-em-14': 'Step 1: Add the prices of both toys (₹185 + ₹340). Step 2: Subtract the ₹500 Leo already has.',
  'g3-em-15': 'Divide 52 by 8 to see how many full vans are filled and how many students are left over. Remember the leftover students also need a van!',
  'g3-em-16': 'Write down the 4 digits inside the Red basket, then check each option to see which number uses ONLY those digits (none from the Blue basket).',
  'g3-ach-1': 'Step 1: Find milk from Type-P (5 × 7 L). Step 2: Find milk from Type-Q (7 × 4 L). Step 3: Add both to the 4 L already inside the barrel.',
  'g3-ach-2': 'Start with the first line: 3 equal ★ add up to 27, so divide 27 by 3 to find ★. Then use the second line to find ●.',
  'g3-ach-3': 'Build the 4 digits one by one from left to right: Thousands = 5, Hundreds = 5 − 2, Tens = double Hundreds, Ones = Tens + 1.',
  'g3-ach-4': 'Step 1: Find the weight of 1 watermelon (4 × 300 g). Step 2: Find the weight of 2 watermelons + 3 mangoes, then convert grams to kg and g.',
  'g3-ach-5': 'Keep (Ira, Vijay) together as a block and (Hema, Nidhi) together as a block. Place Eshan at 5th and put Ira’s block ahead of Hema’s.',
  'g3-ach-6': 'Step 1: Add 1 to the 12 currently shaded boxes. Step 2: Subtract the new shaded count from 20 to find how many boxes stay unshaded.',
  'g3-ach-7': 'Work right to left! Ones column: 6 + Q ends in 1 (so 6 + Q = 11, carry 1 to the tens). Now use the carry in the tens column to find P.',
  'g3-ach-8': 'Step 1: Find the price of 1 pen (3 × ₹8). Step 2: Find 4 pens and 5 pencils separately, then add them together.',
  'g3-ach-9': 'Convert Route P into metres first (1 km 450 m = 1,450 m). Then compare with 1,214 m and subtract the smaller from the larger.',
  'g3-ach-10': 'Try the "all ducks" trick: if all 10 animals had 2 legs, that is 20 legs. Find how many extra legs remain (28 − 20). Each cow adds 2 extra legs!',
  'g3-ach-11': 'Look at the Before and After picture: to clear the bridge completely, the truck must travel the bridge length PLUS its own length (420 m + 20 m). Then divide total distance by 22 s.',
};

export function getQuestionHint(q: ImoQuestion): string {
  if (q.hint && q.hint.trim()) return q.hint.trim();
  if (QUESTION_HINTS[q.id]) return QUESTION_HINTS[q.id];
  return 'Break the problem into small steps, write down the given numbers on your rough pad, and check the units before picking an option.';
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildImoExamPaper(grade: ImoGrade, section: ImoSectionId): ImoQuestion[] {
  if (grade !== 3) return [];

  const bySection = (sec: ImoCoreSection, take: number) =>
    shuffle(IMO_GRADE_3_BANK.filter((q) => q.section === sec)).slice(0, take);

  if (section === 'fullMock') {
    return [
      ...bySection('logicalReasoning', 10),
      ...bySection('mathematicalReasoning', 10),
      ...bySection('everydayMathematics', 10),
      ...bySection('achievers', 5),
    ];
  }

  if (section === 'mistakeReview') {
    return [];
  }

  const count = IMO_SECTION_META[section].questionCount;
  return bySection(section, count);
}
