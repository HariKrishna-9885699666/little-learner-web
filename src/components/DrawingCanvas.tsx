import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import type { MathStickerKind, PageBackground, Stroke, StrokePoint, StrokeTool } from '../types';
import { newId } from '../lib/ids';
import { getStickerSize } from '../lib/mathStickers';
import './DrawingCanvas.css';

export type CanvasMode =
  | 'draw'
  | 'highlighter'
  | 'erasePart'
  | 'erase'
  | 'fill'
  | 'line'
  | 'rect'
  | 'circle'
  | 'triangle'
  | 'text'
  | 'sticker'
  | 'pan';

export interface DrawingCanvasHandle {
  undo: () => void;
  redo: () => void;
  clear: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

interface Props {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  background: PageBackground;
  mode: CanvasMode;
  color: string;
  penWidth: number;
  stickerKind?: MathStickerKind;
  disabled?: boolean;
  ariaLabel?: string;
  variant?: 'default' | 'compact';
}

function MathStickerSvg({
  kind,
  cx,
  cy,
  color,
}: {
  kind: MathStickerKind;
  cx: number;
  cy: number;
  color: string;
}) {
  const { w, h } = getStickerSize(kind);
  const x = cx - w / 2;
  const y = cy - h / 2;

  if (kind === 'ruler') {
    return (
      <g transform={`translate(${x},${y})`}>
        <rect x={0} y={0} width={w} height={h} rx={6} fill="#fffbeb" fillOpacity={0.92} stroke={color} strokeWidth={1.8} />
        {Array.from({ length: 21 }, (_, i) => {
          const tx = 14 + i * 11.6;
          const major = i % 2 === 0;
          return (
            <g key={i}>
              <line x1={tx} y1={0} x2={tx} y2={major ? 16 : 9} stroke={color} strokeWidth={major ? 1.6 : 1} />
              {major ? (
                <text x={tx} y={32} textAnchor="middle" fontSize={11} fontWeight={700} fill={color}>
                  {i / 2}
                </text>
              ) : null}
            </g>
          );
        })}
        <text x={w - 14} y={42} textAnchor="end" fontSize={9} fontWeight={700} fill={color}>
          cm
        </text>
      </g>
    );
  }

  if (kind === 'protractor') {
    const r = 84;
    const ox = w / 2;
    const oy = h - 12;
    return (
      <g transform={`translate(${x},${y})`}>
        <path d={`M ${ox - r} ${oy} A ${r} ${r} 0 0 1 ${ox + r} ${oy} Z`} fill="#eff6ff" fillOpacity={0.85} stroke={color} strokeWidth={1.8} />
        <path d={`M ${ox - 28} ${oy} A 28 28 0 0 1 ${ox + 28} ${oy}`} fill="none" stroke={color} strokeWidth={1} strokeDasharray="3 2" />
        <circle cx={ox} cy={oy} r={3} fill={color} />
        {Array.from({ length: 13 }, (_, idx) => {
          const deg = idx * 15;
          const rad = (deg * Math.PI) / 180;
          const x1 = ox - r * Math.cos(rad);
          const y1 = oy - r * Math.sin(rad);
          const major = deg % 30 === 0;
          const inner = major ? r - 12 : r - 7;
          const x2 = ox - inner * Math.cos(rad);
          const y2 = oy - inner * Math.sin(rad);
          const lx = ox - (r - 23) * Math.cos(rad);
          const ly = oy - (r - 23) * Math.sin(rad) + 3;
          return (
            <g key={deg}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={major ? 1.5 : 1} />
              {major ? (
                <text x={lx} y={ly} textAnchor="middle" fontSize={9.5} fontWeight={700} fill={color}>
                  {deg}°
                </text>
              ) : null}
            </g>
          );
        })}
      </g>
    );
  }

  if (kind === 'numberLine') {
    const lineY = 18;
    return (
      <g transform={`translate(${x},${y})`}>
        <line x1={8} y1={lineY} x2={w - 8} y2={lineY} stroke={color} strokeWidth={2} />
        <polygon points={`4,${lineY} 13,${lineY - 5} 13,${lineY + 5}`} fill={color} />
        <polygon points={`${w - 4},${lineY} ${w - 13},${lineY - 5} ${w - 13},${lineY + 5}`} fill={color} />
        {Array.from({ length: 11 }, (_, i) => {
          const tx = 20 + i * 24;
          return (
            <g key={i}>
              <line x1={tx} y1={lineY - 7} x2={tx} y2={lineY + 7} stroke={color} strokeWidth={1.8} />
              <text x={tx} y={lineY + 21} textAnchor="middle" fontSize={11} fontWeight={700} fill={color}>
                {i}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  // Blank clock face
  const r = 56;
  const ox = w / 2;
  const oy = h / 2;
  return (
    <g transform={`translate(${x},${y})`}>
      <circle cx={ox} cy={oy} r={r} fill="#ffffff" fillOpacity={0.92} stroke={color} strokeWidth={2.2} />
      {Array.from({ length: 12 }, (_, idx) => {
        const n = idx + 1;
        const rad = ((n * 30 - 90) * Math.PI) / 180;
        return (
          <g key={n}>
            <line
              x1={ox + (r - 4) * Math.cos(rad)}
              y1={oy + (r - 4) * Math.sin(rad)}
              x2={ox + r * Math.cos(rad)}
              y2={oy + r * Math.sin(rad)}
              stroke={color}
              strokeWidth={1.6}
            />
            <text
              x={ox + (r - 14) * Math.cos(rad)}
              y={oy + (r - 14) * Math.sin(rad) + 4}
              textAnchor="middle"
              fontSize={11}
              fontWeight={800}
              fill={color}
            >
              {n}
            </text>
          </g>
        );
      })}
      <circle cx={ox} cy={oy} r={3.5} fill={color} />
    </g>
  );
}

function pointsToSmoothPath(points: StrokePoint[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x} ${p.y} L ${p.x + 0.01} ${p.y + 0.01}`;
  }
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x} ${points[i].y} ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

export function strokeToSvgPath(stroke: Stroke): string {
  const pts = stroke.points;
  if (pts.length === 0) return '';
  const a = pts[0];
  const b = pts[pts.length - 1];

  if (stroke.tool === 'line') {
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  }
  if (stroke.tool === 'rect') {
    const x1 = Math.min(a.x, b.x);
    const y1 = Math.min(a.y, b.y);
    const x2 = Math.max(a.x, b.x);
    const y2 = Math.max(a.y, b.y);
    return `M ${x1} ${y1} L ${x2} ${y1} L ${x2} ${y2} L ${x1} ${y2} Z`;
  }
  if (stroke.tool === 'circle') {
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const rx = Math.max(1, Math.abs(b.x - a.x) / 2);
    const ry = Math.max(1, Math.abs(b.y - a.y) / 2);
    return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
  }
  if (stroke.tool === 'triangle') {
    const x1 = Math.min(a.x, b.x);
    const y1 = Math.min(a.y, b.y);
    const x2 = Math.max(a.x, b.x);
    const y2 = Math.max(a.y, b.y);
    const midX = (x1 + x2) / 2;
    return `M ${midX} ${y1} L ${x2} ${y2} L ${x1} ${y2} Z`;
  }

  const smooth = pointsToSmoothPath(pts);
  return stroke.fill && stroke.fill !== 'none' ? `${smooth} Z` : smooth;
}

function distSqToSegment(p: StrokePoint, a: StrokePoint, b: StrokePoint): number {
  const vx = b.x - a.x;
  const vy = b.y - a.y;
  const wx = p.x - a.x;
  const wy = p.y - a.y;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return wx * wx + wy * wy;
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) {
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    return dx * dx + dy * dy;
  }
  const t = c1 / c2;
  const px = a.x + t * vx;
  const py = a.y + t * vy;
  const dx = p.x - px;
  const dy = p.y - py;
  return dx * dx + dy * dy;
}

function pointInPolygon(point: StrokePoint, poly: StrokePoint[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi || 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function hitsStroke(stroke: Stroke, point: StrokePoint, radius = 16): boolean {
  const r2 = radius * radius;
  const pts = stroke.points;
  if (pts.length === 0) return false;
  const a = pts[0];
  const b = pts[pts.length - 1];

  if (stroke.tool === 'text' && stroke.text) {
    const fontSize = Math.max(16, stroke.width * 3.5);
    const estW = Math.max(32, stroke.text.length * fontSize * 0.6);
    return (
      point.x >= a.x - 10 &&
      point.x <= a.x + estW + 10 &&
      point.y >= a.y - fontSize - 6 &&
      point.y <= a.y + 10
    );
  }
  if (stroke.tool === 'sticker' && stroke.stickerKind) {
    const { w, h } = getStickerSize(stroke.stickerKind);
    return (
      point.x >= a.x - w / 2 &&
      point.x <= a.x + w / 2 &&
      point.y >= a.y - h / 2 &&
      point.y <= a.y + h / 2
    );
  }

  if (stroke.tool === 'line') {
    return distSqToSegment(point, a, b) <= r2;
  }
  if (stroke.tool === 'rect') {
    const x1 = Math.min(a.x, b.x);
    const y1 = Math.min(a.y, b.y);
    const x2 = Math.max(a.x, b.x);
    const y2 = Math.max(a.y, b.y);
    if (stroke.fill && point.x >= x1 && point.x <= x2 && point.y >= y1 && point.y <= y2) {
      return true;
    }
    const edges: [StrokePoint, StrokePoint][] = [
      [{ x: x1, y: y1 }, { x: x2, y: y1 }],
      [{ x: x2, y: y1 }, { x: x2, y: y2 }],
      [{ x: x2, y: y2 }, { x: x1, y: y2 }],
      [{ x: x1, y: y2 }, { x: x1, y: y1 }],
    ];
    return edges.some(([e1, e2]) => distSqToSegment(point, e1, e2) <= r2);
  }
  if (stroke.tool === 'circle') {
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const rx = Math.max(1, Math.abs(b.x - a.x) / 2);
    const ry = Math.max(1, Math.abs(b.y - a.y) / 2);
    const norm = ((point.x - cx) ** 2) / (rx * rx) + ((point.y - cy) ** 2) / (ry * ry);
    if (stroke.fill && norm <= 1) return true;
    return norm >= 0.65 && norm <= 1.38;
  }
  if (stroke.tool === 'triangle') {
    const x1 = Math.min(a.x, b.x);
    const y1 = Math.min(a.y, b.y);
    const x2 = Math.max(a.x, b.x);
    const y2 = Math.max(a.y, b.y);
    const tri: StrokePoint[] = [
      { x: (x1 + x2) / 2, y: y1 },
      { x: x2, y: y2 },
      { x: x1, y: y2 },
    ];
    if (stroke.fill && pointInPolygon(point, tri)) return true;
    return (
      distSqToSegment(point, tri[0], tri[1]) <= r2 ||
      distSqToSegment(point, tri[1], tri[2]) <= r2 ||
      distSqToSegment(point, tri[2], tri[0]) <= r2
    );
  }

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const dx = p.x - point.x;
    const dy = p.y - point.y;
    if (dx * dx + dy * dy <= r2) return true;
    if (i > 0 && distSqToSegment(point, pts[i - 1], p) <= r2) return true;
  }
  return false;
}

function containsForFill(stroke: Stroke, point: StrokePoint): boolean {
  const pts = stroke.points;
  if (pts.length < 2) return false;
  const a = pts[0];
  const b = pts[pts.length - 1];

  if (stroke.tool === 'rect') {
    const x1 = Math.min(a.x, b.x);
    const y1 = Math.min(a.y, b.y);
    const x2 = Math.max(a.x, b.x);
    const y2 = Math.max(a.y, b.y);
    return point.x >= x1 && point.x <= x2 && point.y >= y1 && point.y <= y2;
  }
  if (stroke.tool === 'circle') {
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const rx = Math.max(1, Math.abs(b.x - a.x) / 2);
    const ry = Math.max(1, Math.abs(b.y - a.y) / 2);
    return ((point.x - cx) ** 2) / (rx * rx) + ((point.y - cy) ** 2) / (ry * ry) <= 1;
  }
  if (stroke.tool === 'triangle') {
    const x1 = Math.min(a.x, b.x);
    const y1 = Math.min(a.y, b.y);
    const x2 = Math.max(a.x, b.x);
    const y2 = Math.max(a.y, b.y);
    return pointInPolygon(point, [
      { x: (x1 + x2) / 2, y: y1 },
      { x: x2, y: y2 },
      { x: x1, y: y2 },
    ]);
  }
  if (stroke.tool === 'pen' && pts.length >= 4) {
    return pointInPolygon(point, pts);
  }
  return false;
}

/** Splits freehand strokes wherever points fall inside the eraser radius. */
function erasePartFromStrokes(
  list: Stroke[],
  point: StrokePoint,
  radius: number,
): { next: Stroke[]; changed: boolean } {
  const r2 = radius * radius;
  let changed = false;
  const next: Stroke[] = [];

  for (const s of list) {
    if (s.tool === 'pen' || s.tool === 'highlighter') {
      if (s.points.length === 1) {
        const dx = s.points[0].x - point.x;
        const dy = s.points[0].y - point.y;
        if (dx * dx + dy * dy <= r2) {
          changed = true;
          continue;
        }
        next.push(s);
        continue;
      }

      const chunks: StrokePoint[][] = [];
      let current: StrokePoint[] = [];
      let strokeTouched = false;

      for (const pt of s.points) {
        const dx = pt.x - point.x;
        const dy = pt.y - point.y;
        if (dx * dx + dy * dy <= r2) {
          strokeTouched = true;
          if (current.length >= 2) {
            chunks.push(current);
          }
          current = [];
        } else {
          current.push(pt);
        }
      }
      if (current.length >= 2) {
        chunks.push(current);
      }

      if (!strokeTouched) {
        next.push(s);
      } else {
        changed = true;
        chunks.forEach((pts, idx) => {
          next.push({
            ...s,
            id: idx === 0 ? s.id : newId(),
            points: pts,
            fill: undefined,
          });
        });
      }
    } else if (hitsStroke(s, point, radius)) {
      changed = true;
    } else {
      next.push(s);
    }
  }

  return { next, changed };
}

function backgroundStyle(bg: PageBackground): CSSProperties {
  if (bg === 'lined') {
    return {
      backgroundImage:
        'repeating-linear-gradient(transparent, transparent 31px, #e3ebf6 32px)',
      backgroundSize: '100% 32px',
    };
  }
  if (bg === 'grid') {
    return {
      backgroundImage:
        'linear-gradient(#eaeef5 1px, transparent 1px), linear-gradient(90deg, #eaeef5 1px, transparent 1px)',
      backgroundSize: '26px 26px',
    };
  }
  return {};
}

const SHAPE_MODES = new Set<CanvasMode>(['line', 'rect', 'circle', 'triangle']);

export const DrawingCanvas = forwardRef<DrawingCanvasHandle, Props>(function DrawingCanvas(
  {
    strokes,
    onChange,
    background,
    mode,
    color,
    penWidth,
    stickerKind = 'ruler',
    disabled,
    ariaLabel = 'Drawing canvas',
    variant = 'default',
  },
  ref,
) {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [history, setHistory] = useState<{ past: Stroke[][]; future: Stroke[][] }>({
    past: [],
    future: [],
  });

  const [draftStroke, setDraftStroke] = useState<Stroke | null>(null);
  const [textDraft, setTextDraft] = useState<{ point: StrokePoint; value: string } | null>(null);
  const draftRef = useRef<Stroke | null>(null);
  const erasingModeRef = useRef<'erase' | 'erasePart' | null>(null);
  const erasedAnyRef = useRef(false);
  const strokesBeforeEraseRef = useRef<Stroke[]>([]);
  const strokesRef = useRef(strokes);
  strokesRef.current = strokes;

  const panStart = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number } | null>(
    null,
  );

  const commit = useCallback(
    (next: Stroke[], previous?: Stroke[]) => {
      setHistory((h) => ({ past: [...h.past, previous ?? strokesRef.current], future: [] }));
      onChange(next);
    },
    [onChange],
  );

  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const prev = h.past[h.past.length - 1];
      const past = h.past.slice(0, -1);
      onChange(prev);
      return { past, future: [strokesRef.current, ...h.future] };
    });
  }, [onChange]);

  const redo = useCallback(() => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const [next, ...future] = h.future;
      onChange(next);
      return { past: [...h.past, strokesRef.current], future };
    });
  }, [onChange]);

  const clear = useCallback(() => {
    if (strokesRef.current.length === 0) return;
    commit([], strokesRef.current);
  }, [commit]);

  useImperativeHandle(
    ref,
    () => ({
      undo,
      redo,
      clear,
      canUndo: history.past.length > 0,
      canRedo: history.future.length > 0,
    }),
    [undo, redo, clear, history],
  );

  useEffect(() => {
    setHistory({ past: [], future: [] });
  }, []);

  const clientToSvg = (clientX: number, clientY: number): StrokePoint | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const vb = svg.viewBox.baseVal;
    const scaleX = vb.width > 0 ? vb.width / rect.width : 1;
    const scaleY = vb.height > 0 ? vb.height / rect.height : 1;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const applyErase = (point: StrokePoint, kind: 'erase' | 'erasePart') => {
    const radius = Math.max(16, penWidth * 3.2);
    if (kind === 'erasePart') {
      const { next, changed } = erasePartFromStrokes(strokesRef.current, point, radius);
      if (changed) {
        erasedAnyRef.current = true;
        onChange(next);
      }
      return;
    }
    const filtered = strokesRef.current.filter((s) => !hitsStroke(s, point, radius));
    if (filtered.length !== strokesRef.current.length) {
      erasedAnyRef.current = true;
      onChange(filtered);
    }
  };

  const applyFillAt = (point: StrokePoint) => {
    const list = strokesRef.current;
    // Search top-most shape/closed loop first
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i];
      if (containsForFill(s, point)) {
        const updated = list.map((item, idx) => (idx === i ? { ...item, fill: color } : item));
        commit(updated, list);
        return;
      }
    }
    // If empty canvas was tapped, fill/update background sheet at the bottom layer
    const bgId = 'canvas-bg-fill';
    const existingIdx = list.findIndex((s) => s.id === bgId);
    const bgStroke: Stroke = {
      id: bgId,
      color: 'transparent',
      width: 0,
      points: [
        { x: 0, y: 0 },
        { x: 800, y: 600 },
      ],
      tool: 'rect',
      fill: color,
      opacity: 0.22,
    };
    if (existingIdx >= 0) {
      const updated = list.map((s, i) => (i === existingIdx ? bgStroke : s));
      commit(updated, list);
    } else {
      commit([bgStroke, ...list], list);
    }
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);

    if (mode === 'pan') {
      const wrap = wrapRef.current;
      if (!wrap) return;
      panStart.current = {
        x: e.clientX,
        y: e.clientY,
        scrollLeft: wrap.scrollLeft,
        scrollTop: wrap.scrollTop,
      };
      return;
    }

    const point = clientToSvg(e.clientX, e.clientY);
    if (!point) return;

    if (mode === 'text') {
      setTextDraft({ point, value: '' });
      return;
    }

    if (mode === 'sticker') {
      const stickerStroke: Stroke = {
        id: newId(),
        color,
        width: penWidth,
        points: [point],
        tool: 'sticker',
        stickerKind,
      };
      commit([...strokesRef.current, stickerStroke], strokesRef.current);
      return;
    }

    if (mode === 'fill') {
      applyFillAt(point);
      return;
    }

    if (mode === 'erase' || mode === 'erasePart') {
      erasingModeRef.current = mode;
      erasedAnyRef.current = false;
      strokesBeforeEraseRef.current = strokesRef.current;
      applyErase(point, mode);
      return;
    }

    const tool: StrokeTool = mode === 'draw' ? 'pen' : (mode as StrokeTool);
    const stroke: Stroke = {
      id: newId(),
      color,
      width: tool === 'highlighter' ? Math.max(16, penWidth * 3.5) : penWidth,
      points: SHAPE_MODES.has(mode) ? [point, point] : [point],
      tool,
      opacity: tool === 'highlighter' ? 0.36 : undefined,
    };
    draftRef.current = stroke;
    setDraftStroke(stroke);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (mode === 'pan' && panStart.current && wrapRef.current) {
      wrapRef.current.scrollLeft = panStart.current.scrollLeft - (e.clientX - panStart.current.x);
      wrapRef.current.scrollTop = panStart.current.scrollTop - (e.clientY - panStart.current.y);
      return;
    }

    const point = clientToSvg(e.clientX, e.clientY);
    if (!point) return;

    if (erasingModeRef.current) {
      applyErase(point, erasingModeRef.current);
      return;
    }

    if (!draftRef.current) return;
    const isShape = SHAPE_MODES.has(mode);
    const nextStroke: Stroke = {
      ...draftRef.current,
      points: isShape ? [draftRef.current.points[0], point] : [...draftRef.current.points, point],
    };
    draftRef.current = nextStroke;
    setDraftStroke(nextStroke);
  };

  const onPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (mode === 'pan') {
      panStart.current = null;
      return;
    }

    if (erasingModeRef.current) {
      erasingModeRef.current = null;
      if (erasedAnyRef.current) {
        setHistory((h) => ({ past: [...h.past, strokesBeforeEraseRef.current], future: [] }));
      }
    }

    if (draftRef.current) {
      const finished = draftRef.current;
      draftRef.current = null;
      setDraftStroke(null);
      commit([...strokesRef.current, finished], strokesRef.current);
    }

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  };

  const commitTextDraft = () => {
    if (!textDraft) return;
    const trimmed = textDraft.value.trim();
    if (trimmed) {
      const stroke: Stroke = {
        id: newId(),
        color,
        width: penWidth,
        points: [textDraft.point],
        tool: 'text',
        text: trimmed,
      };
      commit([...strokesRef.current, stroke], strokesRef.current);
    }
    setTextDraft(null);
  };

  const allStrokes = draftStroke ? [...strokes, draftStroke] : strokes;

  return (
    <div
      className={`canvas-wrap canvas-wrap--${mode} canvas-wrap--${variant}`}
      ref={wrapRef}
      style={backgroundStyle(background)}
    >
      {allStrokes.length === 0 && !textDraft ? (
        <span className="canvas-empty-hint">Draw here with your finger, stylus, or mouse</span>
      ) : null}
      <svg
        ref={svgRef}
        className="drawing-canvas"
        viewBox="0 0 800 600"
        preserveAspectRatio="none"
        role="img"
        aria-label={ariaLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {allStrokes.map((s) => {
          if (s.tool === 'text' && s.text && s.points[0]) {
            const fontSize = Math.max(16, s.width * 3.5);
            return (
              <text
                key={s.id}
                x={s.points[0].x}
                y={s.points[0].y}
                fill={s.color}
                fontSize={fontSize}
                fontWeight={700}
                fontFamily="inherit"
              >
                {s.text}
              </text>
            );
          }
          if (s.tool === 'sticker' && s.stickerKind && s.points[0]) {
            return (
              <MathStickerSvg
                key={s.id}
                kind={s.stickerKind}
                cx={s.points[0].x}
                cy={s.points[0].y}
                color={s.color}
              />
            );
          }
          return (
            <path
              key={s.id}
              d={strokeToSvgPath(s)}
              fill={s.fill ?? 'none'}
              fillOpacity={s.opacity ?? 1}
              stroke={s.color}
              strokeOpacity={s.opacity ?? (s.tool === 'highlighter' ? 0.36 : 1)}
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>

      {textDraft ? (
        <form
          className="canvas-text-popover"
          style={{
            left: `${Math.min(72, Math.max(4, (textDraft.point.x / 800) * 100))}%`,
            top: `${Math.min(82, Math.max(4, (textDraft.point.y / 600) * 100))}%`,
          }}
          onSubmit={(e) => {
            e.preventDefault();
            commitTextDraft();
          }}
        >
          <input
            type="text"
            autoFocus
            className="canvas-text-popover__input"
            style={{ color }}
            value={textDraft.value}
            onChange={(e) => setTextDraft({ ...textDraft, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setTextDraft(null);
            }}
            placeholder="Type label…"
            maxLength={80}
          />
          <button type="submit" className="btn btn--primary btn--sm">
            Add
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setTextDraft(null)}
          >
            Cancel
          </button>
        </form>
      ) : null}
    </div>
  );
});
