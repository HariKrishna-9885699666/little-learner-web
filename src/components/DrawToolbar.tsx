import {
  Circle,
  Eraser,
  Hand,
  Highlighter,
  Minus,
  PaintBucket,
  PenTool,
  Redo2,
  Ruler,
  Scissors,
  Square,
  Trash2,
  Triangle,
  Type,
  Undo2,
} from 'lucide-react';
import { MATH_STICKER_LIST } from '../lib/mathStickers';
import type { MathStickerKind } from '../types';
import type { CanvasMode } from './DrawingCanvas';

const COLORS = [
  { hex: '#1e2433', name: 'Ink' },
  { hex: '#4f6af5', name: 'Blue' },
  { hex: '#0ea5e9', name: 'Sky' },
  { hex: '#2e9b78', name: 'Green' },
  { hex: '#eab308', name: 'Yellow' },
  { hex: '#f97316', name: 'Orange' },
  { hex: '#ef4444', name: 'Red' },
  { hex: '#ec4899', name: 'Pink' },
  { hex: '#7c5cbf', name: 'Purple' },
];

const SIZES = [
  { width: 2, label: 'S' },
  { width: 4, label: 'M' },
  { width: 8, label: 'L' },
  { width: 14, label: 'XL' },
];

const DRAWING_MODES = new Set<CanvasMode>([
  'draw',
  'highlighter',
  'fill',
  'line',
  'rect',
  'circle',
  'triangle',
  'text',
  'sticker',
]);

interface Props {
  mode: CanvasMode;
  color: string;
  penWidth?: number;
  stickerKind?: MathStickerKind;
  /** 'compact' = icon-only top bar (exam rough pad); 'rail' = vertical left tool rail; 'topbar' = colors/sizes/history bar */
  part?: 'all' | 'rail' | 'topbar';
  onMode: (m: CanvasMode) => void;
  onColor: (c: string) => void;
  onPenWidth?: (w: number) => void;
  onStickerKind?: (k: MathStickerKind) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export function DrawToolbar({
  mode,
  color,
  penWidth = 4,
  stickerKind = 'ruler',
  part = 'all',
  onMode,
  onColor,
  onPenWidth,
  onStickerKind,
  onUndo,
  onRedo,
  onClear,
  canUndo,
  canRedo,
}: Props) {
  const toolBtn = (id: CanvasMode, label: string, icon: React.ReactNode) => (
    <button
      key={id}
      type="button"
      className={`draw-icon-btn${mode === id ? ' draw-icon-btn--active' : ''}`}
      onClick={() => onMode(id)}
      aria-pressed={mode === id}
      title={label}
      aria-label={label}
    >
      {icon}
    </button>
  );

  const toolsGroup = (
    <div
      className={part === 'rail' ? 'draw-rail' : 'draw-tools-strip'}
      role="group"
      aria-label="Drawing tools"
    >
      {toolBtn('draw', 'Pen', <PenTool size={16} aria-hidden="true" />)}
      {toolBtn('highlighter', 'Highlight', <Highlighter size={16} aria-hidden="true" />)}
      {toolBtn('fill', 'Fill Color', <PaintBucket size={16} aria-hidden="true" />)}
      {toolBtn('erasePart', 'Erase Part', <Scissors size={16} aria-hidden="true" />)}
      {toolBtn('erase', 'Erase Line', <Eraser size={16} aria-hidden="true" />)}
      <span className={part === 'rail' ? 'draw-rail__sep' : 'draw-tools-strip__sep'} aria-hidden="true" />
      {toolBtn('line', 'Straight Line', <Minus size={16} aria-hidden="true" />)}
      {toolBtn('rect', 'Rectangle', <Square size={16} aria-hidden="true" />)}
      {toolBtn('circle', 'Circle', <Circle size={16} aria-hidden="true" />)}
      {toolBtn('triangle', 'Triangle', <Triangle size={16} aria-hidden="true" />)}
      {toolBtn('text', 'Text Label', <Type size={16} aria-hidden="true" />)}
      {toolBtn('sticker', 'Math Stickers', <Ruler size={16} aria-hidden="true" />)}
      {toolBtn('pan', 'Move / Pan', <Hand size={16} aria-hidden="true" />)}
    </div>
  );

  if (part === 'rail') {
    return toolsGroup;
  }

  const controlsBar = (
    <div className="draw-toolbar__row">
      <div className="draw-toolbar__colors" role="group" aria-label="Colors">
        {COLORS.map((c) => (
          <button
            key={c.hex}
            type="button"
            className={`color-swatch${
              color === c.hex && DRAWING_MODES.has(mode) ? ' color-swatch--active' : ''
            }`}
            style={{ backgroundColor: c.hex }}
            onClick={() => {
              onColor(c.hex);
              if (!DRAWING_MODES.has(mode)) onMode('draw');
            }}
            aria-label={c.name}
            title={c.name}
            aria-pressed={color === c.hex && DRAWING_MODES.has(mode)}
          />
        ))}
        <label className="color-picker-chip" title="Pick any custom color">
          <input
            type="color"
            value={color}
            onChange={(e) => {
              onColor(e.target.value);
              if (!DRAWING_MODES.has(mode)) onMode('draw');
            }}
            aria-label="Custom color"
          />
          <span className="color-picker-chip__ring" style={{ backgroundColor: color }} />
        </label>
      </div>

      {onPenWidth ? (
        <div className="draw-toolbar__sizes" role="group" aria-label="Brush size">
          {SIZES.map((s) => (
            <button
              key={s.width}
              type="button"
              className={`size-pill${penWidth === s.width ? ' size-pill--active' : ''}`}
              onClick={() => onPenWidth(s.width)}
              aria-label={`Size ${s.label}`}
              aria-pressed={penWidth === s.width}
              title={`Size ${s.label}`}
            >
              <span
                className="size-pill__dot"
                style={{ width: Math.min(12, s.width + 3), height: Math.min(12, s.width + 3) }}
              />
            </button>
          ))}
        </div>
      ) : null}

      <div className="draw-toolbar__group">
        <button
          type="button"
          className="btn btn--secondary btn--icon draw-hist-btn"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
          title="Undo"
        >
          <Undo2 size={16} />
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--icon draw-hist-btn"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
          title="Redo"
        >
          <Redo2 size={16} />
        </button>
        <button
          type="button"
          className="btn btn--danger-ghost btn--icon draw-hist-btn"
          onClick={onClear}
          aria-label="Clear page"
          title="Clear page"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );

  const stickerStrip =
    mode === 'sticker' ? (
      <div className="draw-toolbar__stickers" role="group" aria-label="Choose a math sticker">
        <span className="draw-toolbar__sticker-hint">Tap canvas to stamp:</span>
        {MATH_STICKER_LIST.map((st) => (
          <button
            key={st.kind}
            type="button"
            className={`page-chip${stickerKind === st.kind ? ' page-chip--active' : ''}`}
            onClick={() => onStickerKind?.(st.kind)}
            aria-pressed={stickerKind === st.kind}
          >
            <span aria-hidden="true">{st.emoji}</span>
            <span>{st.label}</span>
          </button>
        ))}
      </div>
    ) : null;

  return (
    <div
      className={`draw-toolbar${part === 'topbar' ? ' draw-toolbar--slim' : ''}`}
      role="toolbar"
      aria-label="Drawing tools"
    >
      {part === 'all' ? toolsGroup : null}
      {controlsBar}
      {stickerStrip}
    </div>
  );
}
