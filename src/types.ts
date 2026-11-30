export type PageBackground = 'blank' | 'lined' | 'grid';

export type ImoGrade = 3 | 4 | 5 | 6;

export type ImoSectionId =
  | 'logicalReasoning'
  | 'mathematicalReasoning'
  | 'everydayMathematics'
  | 'achievers'
  | 'fullMock'
  | 'mistakeReview';

export type ImoCoreSection = Exclude<ImoSectionId, 'fullMock' | 'mistakeReview'>;

export type ShapeKind = 'circle' | 'square' | 'triangle' | 'star' | 'diamond';

export type QuestionVisual =
  | { kind: 'shapePattern'; shapes: ShapeKind[]; repeatEllipsis?: boolean }
  | { kind: 'numberSeries'; items: string[] }
  | { kind: 'letterTiles'; tiles: { letter: string; num: number }[] }
  | { kind: 'rectangle'; lengthLabel: string; breadthLabel: string }
  | { kind: 'cube'; highlightVertices?: boolean }
  | { kind: 'fractionBar'; rows: number; cols: number; shaded: number; label?: string }
  | { kind: 'fractionPie'; slices: number; shaded: number; label?: string }
  | {
      kind: 'clock';
      hours: number;
      minutes: number;
      label?: string;
      second?: { hours: number; minutes: number; label?: string };
    }
  | { kind: 'compass'; startDir?: 'N' | 'S' | 'E' | 'W' }
  | {
      kind: 'balance';
      leftLabel: string;
      leftCount: number;
      rightLabel: string;
      rightCount: number;
    }
  | {
      kind: 'containers';
      items: { title: string; subtitle: string; fillPct: number; color: string }[];
    }
  | { kind: 'symbolEquation'; lines: string[] }
  | { kind: 'columnMath'; top: string; bottom: string; operator: '+' | '−'; result: string }
  | { kind: 'combinations'; groupA: { label: string; color: string }[]; groupB: string[] }
  | { kind: 'bridgeVehicle'; vehicleLabel: string; bridgeLabel: string }
  | { kind: 'squarePyramid'; rowCounts: number[] }
  | { kind: 'triangleFigure'; splits: number }
  | { kind: 'routeMap'; routeALabel: string; routeBLabel: string }
  | { kind: 'cubeStack'; heights: number[][] }
  | { kind: 'steppedPolygon'; points: [number, number][]; edgeLabels: { x: number; y: number; text: string }[] }
  | { kind: 'numberBond'; center: string; branches: string[] }
  | { kind: 'priceTags'; items: { name: string; price: string; qty?: string; emoji: string }[] }
  | { kind: 'tokenBaskets'; baskets: { title: string; color: string; tokens: number[] }[] }
  | { kind: 'pathGraph'; startLabel: string; endLabel: string; midLabels: string[]; edges: [number, number][] }
  | { kind: 'calendarCard'; month: string; highlightDay: number; highlightWeekday: string; targetDay?: number }
  | { kind: 'equationBox'; parts: string[] }
  | { kind: 'placeValue'; digits: [string, string, string, string]; highlightIndex?: number }
  | { kind: 'rulerCut'; totalLabel: string; cutLabel: string; cutRatio: number }
  | { kind: 'rankingLine'; totalSlots: number; highlightPos: number; leftLabel: string; rightLabel: string; personName: string }
  | { kind: 'infoCards'; cards: { emoji: string; title: string; value: string; accent?: string }[] };

export interface ImoQuestion {
  id: string;
  grade: ImoGrade;
  section: ImoCoreSection;
  subtopic: string;
  marks: 1 | 2;
  prompt: string;
  visual?: QuestionVisual;
  hint?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface ExamAnswerRecord {
  questionId: string;
  prompt: string;
  visual?: QuestionVisual;
  subtopic: string;
  section: ImoCoreSection;
  marks: 1 | 2;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  selectedIndex: number | null;
  explanation: string;
  timeSpentSec?: number;
  flagged?: boolean;
}

export interface StrokePoint {
  x: number;
  y: number;
}

export type MathStickerKind = 'ruler' | 'protractor' | 'numberLine' | 'clock';

export type StrokeTool =
  | 'pen'
  | 'highlighter'
  | 'line'
  | 'rect'
  | 'circle'
  | 'triangle'
  | 'text'
  | 'sticker'
  | 'eraser';

export interface Stroke {
  id: string;
  color: string;
  width: number;
  points: StrokePoint[];
  tool: StrokeTool;
  fill?: string;
  opacity?: number;
  text?: string;
  stickerKind?: MathStickerKind;
}

export interface LearnerProfile {
  id: string;
  nickname: string;
  grade: ImoGrade;
  avatarKey: string;
  createdAt: string;
}

export interface Notebook {
  id: string;
  title: string;
  grade?: ImoGrade;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
}

export interface NotePage {
  id: string;
  notebookId: string;
  title: string;
  textContent: string;
  strokes: Stroke[];
  background: PageBackground;
  grade?: ImoGrade;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
}

export interface RoughWorkPage {
  id: string;
  title: string;
  strokes: Stroke[];
  background: PageBackground;
  grade?: ImoGrade;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
}

export interface MathSession {
  id: string;
  grade: ImoGrade;
  section: ImoSectionId;
  startedAt: string;
  completedAt?: string;
  durationSec?: number;
  timedMode?: boolean;
  questionCount: number;
  correctCount: number;
  totalMarks: number;
  earnedMarks: number;
  records: ExamAnswerRecord[];
}

export interface AppSettings {
  id?: string;
  soundEnabled: boolean;
  reducedMotion: boolean;
  aiSimilarEnabled?: boolean;
  parentPinHash: string;
  pinConfigured: boolean;
}

export interface RecentItem {
  id: string;
  type: 'note' | 'rough' | 'math';
  title: string;
  updatedAt: string;
  path: string;
}
