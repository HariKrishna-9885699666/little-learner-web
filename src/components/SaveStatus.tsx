import { AlertCircle, Check, Loader2 } from 'lucide-react';
import type { SaveState } from '../hooks/useAutosave';

export function SaveStatus({ state }: { state: SaveState }) {
  if (state === 'idle') return null;

  if (state === 'saving') {
    return (
      <span className="save-pill save-pill--saving" role="status" aria-live="polite">
        <Loader2 size={14} aria-hidden="true" />
        Saving…
      </span>
    );
  }

  if (state === 'error') {
    return (
      <span className="save-pill save-pill--error" role="status" aria-live="polite">
        <AlertCircle size={14} aria-hidden="true" />
        Could not save
      </span>
    );
  }

  return (
    <span className="save-pill" role="status" aria-live="polite">
      <Check size={14} aria-hidden="true" />
      Saved
    </span>
  );
}
