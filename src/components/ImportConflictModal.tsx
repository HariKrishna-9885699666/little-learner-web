import { createPortal } from 'react-dom';
import { AlertTriangle, Copy, RefreshCw, X } from 'lucide-react';
import type { ConflictResolution } from '../services/lessonZip';

interface Props {
  lessonTitle: string;
  onResolve: (resolution: ConflictResolution) => void;
}

export function ImportConflictModal({ lessonTitle, onResolve }: Props) {
  return createPortal(
    <div className="modal-backdrop" role="presentation" onClick={() => onResolve('skip')}>
      <div
        className="modal"
        role="dialog"
        aria-labelledby="import-conflict-title"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 480 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span
              className="avatar-badge"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'var(--warn-soft)',
                color: 'var(--warn)',
              }}
            >
              <AlertTriangle size={18} />
            </span>
            <h2 id="import-conflict-title" style={{ margin: 0 }}>
              Lesson already exists
            </h2>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={() => onResolve('skip')}
            aria-label="Cancel import"
          >
            <X size={18} />
          </button>
        </div>

        <p className="muted">
          A lesson named <strong>{lessonTitle}</strong> is already saved in this subject. How would
          you like to import it?
        </p>

        <div className="form-actions" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => onResolve('skip')}
          >
            Skip
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => onResolve('copy')}
          >
            <Copy size={15} aria-hidden="true" />
            <span>Import as Copy</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => onResolve('overwrite')}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Overwrite</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
