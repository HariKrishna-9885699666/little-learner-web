import { useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, PlugZap, X, XCircle } from 'lucide-react';
import {
  DEFAULT_GEMINI_MODEL,
  getVisionSettings,
  saveVisionSettings,
  testGeminiConnection,
  type VisionSettings,
} from '../services/settings';

interface Props {
  onClose: () => void;
  onSaved?: (settings: VisionSettings) => void;
}

export function SettingsModal({ onClose, onSaved }: Props) {
  const initial = getVisionSettings();
  const [apiKey, setApiKey] = useState(initial.apiKey);
  const [modelId, setModelId] = useState(initial.modelId || DEFAULT_GEMINI_MODEL);
  const [customEndpoint, setCustomEndpoint] = useState(initial.customEndpoint);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testGeminiConnection({ apiKey, modelId, customEndpoint });
    setTestResult(res);
    setTesting(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveVisionSettings({ apiKey, modelId, customEndpoint });
    onSaved?.(saved);
    onClose();
  };

  return createPortal(
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-labelledby="vision-settings-title"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 520 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="avatar-badge" style={{ width: 40, height: 40, borderRadius: 12 }}>
              <KeyRound size={18} />
            </span>
            <div>
              <h2 id="vision-settings-title" style={{ margin: 0 }}>
                Lesson Importer Settings
              </h2>
              <p className="muted" style={{ fontSize: '0.84rem', margin: 0 }}>
                BYOK Gemini Vision configuration (stored only on this device)
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', marginTop: '0.5rem' }}>
          <div className="field">
            <label htmlFor="gemini-api-key">Gemini API Key</label>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <input
                id="gemini-api-key"
                className="input"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setTestResult(null);
                }}
                placeholder="AIza..."
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="btn btn--secondary btn--icon"
                onClick={() => setShowKey((s) => !s)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                title={showKey ? 'Hide API key' : 'Show API key'}
              >
                {showKey ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <span className="muted" style={{ fontSize: '0.8rem' }}>
              Saved locally in your browser. Sent directly to Google Gemini only when importing a PDF.
            </span>
          </div>

          <div className="field">
            <label htmlFor="gemini-model-id">Model ID</label>
            <input
              id="gemini-model-id"
              className="input"
              type="text"
              value={modelId}
              onChange={(e) => {
                setModelId(e.target.value);
                setTestResult(null);
              }}
              placeholder={DEFAULT_GEMINI_MODEL}
              autoComplete="off"
              spellCheck={false}
            />
            <span className="muted" style={{ fontSize: '0.8rem' }}>
              Default: <code>{DEFAULT_GEMINI_MODEL}</code>. You can switch to any active Gemini Flash model ID anytime.
            </span>
          </div>

          <div className="field">
            <label htmlFor="gemini-custom-endpoint">Custom Endpoint / Proxy URL (optional)</label>
            <input
              id="gemini-custom-endpoint"
              className="input"
              type="text"
              value={customEndpoint}
              onChange={(e) => {
                setCustomEndpoint(e.target.value);
                setTestResult(null);
              }}
              placeholder="Leave blank for direct Gemini API (or e.g. /api/extract)"
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          {testResult ? (
            <div
              role="status"
              className={testResult.ok ? 'lesson-status-banner lesson-status-banner--ok' : 'lesson-status-banner lesson-status-banner--err'}
            >
              {testResult.ok ? <CheckCircle2 size={17} aria-hidden="true" /> : <XCircle size={17} aria-hidden="true" />}
              <span>{testResult.message}</span>
            </div>
          ) : null}

          <div className="form-actions" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => void handleTest()}
              disabled={testing}
            >
              {testing ? (
                <Loader2 size={16} className="spin" aria-hidden="true" />
              ) : (
                <PlugZap size={16} aria-hidden="true" />
              )}
              <span>{testing ? 'Testing…' : 'Test Connection'}</span>
            </button>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
