import { useRef, useState } from 'react';
import { PenTool } from 'lucide-react';
import type { CanvasMode } from './DrawingCanvas';
import { DrawingCanvas, type DrawingCanvasHandle } from './DrawingCanvas';
import { DrawToolbar } from './DrawToolbar';
import type { MathStickerKind, Stroke } from '../types';

interface Props {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  title?: string;
  compact?: boolean;
}

export function RoughScratchPad({ strokes, onChange, title = 'Rough work', compact }: Props) {
  const canvasRef = useRef<DrawingCanvasHandle>(null);
  const [mode, setMode] = useState<CanvasMode>('draw');
  const [color, setColor] = useState('#1e2433');
  const [penWidth, setPenWidth] = useState(4);
  const [stickerKind, setStickerKind] = useState<MathStickerKind>('ruler');
  const [toolbarVer, setToolbarVer] = useState(0);

  return (
    <div className="scratch-pad">
      {title ? (
        <p className="scratch-pad__title">
          <PenTool size={16} aria-hidden="true" />
          <span>{title}</span>
        </p>
      ) : null}
      <DrawToolbar
        key={toolbarVer}
        mode={mode}
        color={color}
        penWidth={penWidth}
        stickerKind={stickerKind}
        onMode={setMode}
        onColor={setColor}
        onPenWidth={setPenWidth}
        onStickerKind={setStickerKind}
        onUndo={() => {
          canvasRef.current?.undo();
          setToolbarVer((n) => n + 1);
        }}
        onRedo={() => {
          canvasRef.current?.redo();
          setToolbarVer((n) => n + 1);
        }}
        onClear={() => {
          canvasRef.current?.clear();
          setToolbarVer((n) => n + 1);
        }}
        canUndo={canvasRef.current?.canUndo ?? false}
        canRedo={canvasRef.current?.canRedo ?? false}
      />
      <DrawingCanvas
        ref={canvasRef}
        strokes={strokes}
        onChange={(next) => {
          onChange(next);
          setToolbarVer((n) => n + 1);
        }}
        background="grid"
        mode={mode}
        color={color}
        penWidth={penWidth}
        stickerKind={stickerKind}
        ariaLabel="Scratch pad for working out the problem"
        variant={compact ? 'compact' : 'default'}
      />
    </div>
  );
}
