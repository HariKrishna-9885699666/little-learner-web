import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock } from 'lucide-react';
import { verifyPin } from '../lib/pin';

interface Props {
  pinHash: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ParentGate({ pinHash, onSuccess, onCancel }: Props) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyPin(pin, pinHash);
    if (ok) {
      onSuccess();
    } else {
      setError('That PIN did not match. Ask your grown-up for help.');
      setPin('');
    }
  };

  return createPortal(
    <div className="modal-backdrop" role="presentation" onClick={onCancel}>
      <div
        className="modal"
        role="dialog"
        aria-labelledby="gate-title"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span className="avatar-badge" style={{ width: 40, height: 40, borderRadius: 12 }}>
            <Lock size={18} />
          </span>
          <h2 id="gate-title">Grown-up area</h2>
        </div>
        <p className="muted">
          Enter your parent PIN to manage settings, topics, and saved data.
        </p>
        <form onSubmit={submit} className="field">
          <label htmlFor="parent-pin">PIN</label>
          <input
            id="parent-pin"
            className="input"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            pattern="[0-9]*"
            maxLength={8}
            placeholder="••••"
            value={pin}
            autoFocus
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ''));
              setError('');
            }}
            aria-invalid={!!error}
            aria-describedby={error ? 'pin-error' : undefined}
          />
          {error ? (
            <p id="pin-error" className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="form-actions">
            <button type="button" className="btn btn--secondary" onClick={onCancel}>
              Back
            </button>
            <button type="submit" className="btn btn--primary">
              Unlock
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
