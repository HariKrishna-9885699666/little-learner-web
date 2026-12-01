import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Cloud,
  CloudDownload,
  CloudUpload,
  Download,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { ParentGate } from '../components/ParentGate';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { deleteAllLocalData, exportAllData, importAllData } from '../db/database';
import {
  getLearner,
  getSettings,
  listMathSessions,
  saveLearner,
  saveSettings,
} from '../db/store';
import {
  getSavedSyncConfig,
  isCloudSyncAvailable,
  loadBackupFromCloud,
  normalizeSyncUsername,
  saveBackupToCloud,
  type CloudSyncSummary,
} from '../lib/cloudSync';
import { hashPin } from '../lib/pin';
import type { AppSettings, ImoGrade, LearnerProfile } from '../types';
import { ensureBootstrap } from '../db/defaults';

export function ParentPage() {
  const navigate = useNavigate();
  const [unlocked, setUnlocked] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [learner, setLearner] = useState<LearnerProfile | null>(null);
  const [sessions, setSessions] = useState(0);
  const [newPin, setNewPin] = useState('');
  const [pinSaved, setPinSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [importStatus, setImportStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null,
  );
  const [cloudSyncAvailable, setCloudSyncAvailable] = useState(false);
  const [syncUsername, setSyncUsername] = useState(() => getSavedSyncConfig()?.username ?? '');
  const [syncPasscode, setSyncPasscode] = useState('');
  const [syncLastAt, setSyncLastAt] = useState<string | null>(
    () => getSavedSyncConfig()?.lastSyncedAt ?? null,
  );
  const [syncBusy, setSyncBusy] = useState<'save' | 'load' | null>(null);
  const [syncStatus, setSyncStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [syncSummary, setSyncSummary] = useState<CloudSyncSummary | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatBytes = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  useEffect(() => {
    void ensureBootstrap();
    void getSettings().then(setSettings);
    void isCloudSyncAvailable().then(setCloudSyncAvailable);
    void getLearner().then((l) => {
      setLearner(l ?? null);
      if (l?.nickname && !getSavedSyncConfig()?.username) {
        setSyncUsername(normalizeSyncUsername(l.nickname));
      }
    });
    void listMathSessions().then((all) =>
      setSessions(all.filter((s) => s.completedAt).length),
    );
  }, []);

  if (!settings || !learner) {
    return <p className="muted">Loading…</p>;
  }

  if (!unlocked) {
    return (
      <ParentGate
        pinHash={settings.parentPinHash}
        onSuccess={() => setUnlocked(true)}
        onCancel={() => navigate('/')}
      />
    );
  }

  const updatePin = async () => {
    if (newPin.length < 4) return;
    const parentPinHash = await hashPin(newPin);
    const next = { ...settings, parentPinHash, pinConfigured: true };
    setSettings(next);
    await saveSettings(next);
    setNewPin('');
    setPinSaved(true);
    setTimeout(() => setPinSaved(false), 2500);
  };

  const exportData = async () => {
    const json = await exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `little-learner-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      await importAllData(text);
      await ensureBootstrap();
      setSettings(await getSettings());
      setLearner((await getLearner()) ?? null);
      const all = await listMathSessions();
      setSessions(all.filter((s) => s.completedAt).length);
      window.dispatchEvent(new Event('ll-learner-updated'));
      setImportStatus({ kind: 'ok', text: 'Backup restored successfully.' });
    } catch {
      setImportStatus({
        kind: 'err',
        text: 'Could not import that file. Please choose a valid Little Learner JSON backup.',
      });
    }
  };

  const wipe = async () => {
    await deleteAllLocalData();
    await ensureBootstrap();
    setConfirmDelete(false);
    navigate('/');
    window.location.reload();
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Parent Settings</h1>
          <p className="muted">Manage learner profile, review IMO activity, and back up local data.</p>
        </div>
        <Link to="/" className="btn btn--secondary">
          Done
        </Link>
      </header>

      <section className="card section" aria-labelledby="learner-settings">
        <h2 id="learner-settings" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={19} aria-hidden="true" />
          Learner profile
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div className="field">
            <label htmlFor="nickname">First name or nickname</label>
            <input
              id="nickname"
              className="input"
              value={learner.nickname}
              onChange={(e) => setLearner({ ...learner, nickname: e.target.value })}
              onBlur={() => {
                void saveLearner(learner).then(() =>
                  window.dispatchEvent(new Event('ll-learner-updated')),
                );
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="grade">IMO Grade</label>
            <select
              id="grade"
              className="select"
              value={learner.grade}
              onChange={(e) => {
                const updated = { ...learner, grade: Number(e.target.value) as ImoGrade };
                setLearner(updated);
                void saveLearner(updated).then(async () => {
                  window.dispatchEvent(new Event('ll-learner-updated'));
                  const all = await listMathSessions();
                  setSessions(all.filter((s) => s.completedAt).length);
                });
              }}
            >
              <option value={3}>Grade 3</option>
              <option value={4}>Grade 4 (Coming soon)</option>
              <option value={5}>Grade 5 (Coming soon)</option>
              <option value={6}>Grade 6 (Coming soon)</option>
            </select>
          </div>
        </div>
      </section>

      <section className="card section" aria-labelledby="ai-settings">
        <h2 id="ai-settings" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Sparkles size={19} aria-hidden="true" />
          AI practice helper
        </h2>
        <label className="toggle-chip" style={{ width: 'fit-content' }}>
          <input
            type="checkbox"
            checked={Boolean(settings.aiSimilarEnabled)}
            onChange={(e) => {
              const next = { ...settings, aiSimilarEnabled: e.target.checked };
              setSettings(next);
              void saveSettings(next);
            }}
          />
          <span>Show “AI Similar Question” button during exams</span>
        </label>
        <p className="muted" style={{ fontSize: '0.88rem' }}>
          When enabled, your child can generate extra practice questions similar to any exam
          question in a separate tab.
        </p>
      </section>

      <section className="card section" aria-labelledby="activity-review">
        <h2 id="activity-review">Activity summary</h2>
        <p className="muted">
          Completed <strong>{sessions}</strong> IMO exam{sessions === 1 ? '' : 's'} on this
          device. Browse saved notebooks and rough work in{' '}
          <Link to="/work" style={{ fontWeight: 700 }}>
            My Work
          </Link>
          .
        </p>
      </section>

      <section className="card section" aria-labelledby="pin-settings">
        <h2 id="pin-settings" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <KeyRound size={19} aria-hidden="true" />
          Parent PIN
        </h2>
        {!settings.pinConfigured ? (
          <p className="muted">Default PIN is <strong>12345</strong>. Set a personal PIN below.</p>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <input
            className="input"
            type="password"
            inputMode="numeric"
            maxLength={8}
            placeholder="New 4–8 digit PIN"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
            style={{ maxWidth: 220 }}
          />
          <button
            type="button"
            className="btn btn--secondary"
            disabled={newPin.length < 4}
            onClick={() => void updatePin()}
          >
            Save PIN
          </button>
          {pinSaved ? <span className="save-pill">PIN updated</span> : null}
        </div>
      </section>

      {cloudSyncAvailable ? (
      <section className="card section" aria-labelledby="cloud-sync">
        <h2 id="cloud-sync" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Cloud size={19} aria-hidden="true" />
          Cloud Sync (username.json)
        </h2>
        <p className="muted" style={{ fontSize: '0.9rem' }}>
          Save your child’s progress to Vercel Blob as{' '}
          <code>backups/{normalizeSyncUsername(syncUsername) || 'username'}.json</code>. Sign in
          with the same username &amp; passcode on another laptop to load it — and future visits
          will auto-import newer cloud saves automatically.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
          <input
            className="input"
            type="text"
            placeholder="Username (e.g. aarav)"
            value={syncUsername}
            onChange={(e) => setSyncUsername(e.target.value)}
            maxLength={32}
            style={{ maxWidth: 210 }}
            aria-label="Cloud sync username"
          />
          <input
            className="input"
            type="password"
            placeholder="Family passcode (4+ chars)"
            value={syncPasscode}
            onChange={(e) => setSyncPasscode(e.target.value)}
            maxLength={32}
            style={{ maxWidth: 220 }}
            aria-label="Cloud sync passcode"
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '0.2rem' }}>
          <button
            type="button"
            className="btn btn--primary"
            disabled={syncBusy !== null}
            onClick={async () => {
              setSyncBusy('save');
              setSyncStatus(null);
              try {
                const res = await saveBackupToCloud(syncUsername, syncPasscode);
                setSyncUsername(res.username);
                setSyncLastAt(res.savedAt);
                setSyncSummary(res);
                setSyncStatus({
                  kind: 'ok',
                  text: `Saved ${res.pathname} (${formatBytes(res.sizeBytes)}) to cloud!`,
                });
              } catch (err) {
                setSyncStatus({
                  kind: 'err',
                  text: err instanceof Error ? err.message : 'Cloud save failed.',
                });
              } finally {
                setSyncBusy(null);
              }
            }}
          >
            {syncBusy === 'save' ? (
              <Loader2 size={16} className="spin" aria-hidden="true" />
            ) : (
              <CloudUpload size={16} aria-hidden="true" />
            )}
            <span>Save to Cloud</span>
          </button>

          <button
            type="button"
            className="btn btn--secondary"
            disabled={syncBusy !== null}
            onClick={async () => {
              setSyncBusy('load');
              setSyncStatus(null);
              try {
                const res = await loadBackupFromCloud(syncUsername, syncPasscode);
                setSyncUsername(res.username);
                setSyncLastAt(res.savedAt);
                setSyncSummary(res);
                const [nextSettings, nextLearner, allSessions] = await Promise.all([
                  getSettings(),
                  getLearner(),
                  listMathSessions(),
                ]);
                setSettings(nextSettings);
                setLearner(nextLearner ?? null);
                setSessions(allSessions.filter((s) => s.completedAt).length);
                setSyncStatus({
                  kind: 'ok',
                  text: `Loaded ${res.pathname} (${formatBytes(res.sizeBytes)})! Auto-sync is now linked on this device.`,
                });
              } catch (err) {
                setSyncStatus({
                  kind: 'err',
                  text: err instanceof Error ? err.message : 'Cloud load failed.',
                });
              } finally {
                setSyncBusy(null);
              }
            }}
          >
            {syncBusy === 'load' ? (
              <Loader2 size={16} className="spin" aria-hidden="true" />
            ) : (
              <CloudDownload size={16} aria-hidden="true" />
            )}
            <span>Load &amp; Auto-Sync</span>
          </button>
        </div>

        {syncLastAt ? (
          <p className="muted" style={{ fontSize: '0.82rem' }}>
            Last cloud sync: {new Date(syncLastAt).toLocaleString()}
          </p>
        ) : null}

        {syncStatus ? (
          <p
            className={syncStatus.kind === 'err' ? 'form-error' : 'save-pill'}
            style={{ width: 'fit-content' }}
            role="status"
          >
            {syncStatus.text}
          </p>
        ) : null}

        {syncSummary ? (
          <div
            style={{
              marginTop: '0.35rem',
              padding: '0.9rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--surface-subtle)',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
              fontSize: '0.86rem',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem' }}>
              <span>
                <strong>
                  {syncSummary.action === 'save' ? 'Cloud files synced:' : 'Cloud files loaded:'}
                </strong>{' '}
                {syncSummary.files.length} {syncSummary.files.length === 1 ? 'file' : 'files'}
                {syncSummary.skippedFiles > 0
                  ? ` (${syncSummary.skippedFiles} unchanged image${syncSummary.skippedFiles === 1 ? '' : 's'} skipped)`
                  : ''}
              </span>
              <span>
                <strong>Total dump size:</strong> {formatBytes(syncSummary.sizeBytes)}
                {syncSummary.action === 'save' && syncSummary.uploadedBytes < syncSummary.sizeBytes
                  ? ` (${formatBytes(syncSummary.uploadedBytes)} uploaded)`
                  : ''}
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <span className="lesson-lang-badge">
                {syncSummary.counts.lessons} {syncSummary.counts.lessons === 1 ? 'Lesson' : 'Lessons'}
              </span>
              <span className="lesson-lang-badge">
                {syncSummary.counts.lessonPages} Lesson {syncSummary.counts.lessonPages === 1 ? 'Page' : 'Pages'}
              </span>
              <span className="lesson-lang-badge">
                {syncSummary.counts.lessonAssets} {syncSummary.counts.lessonAssets === 1 ? 'Diagram Image' : 'Diagram Images'}
              </span>
              <span className="lesson-lang-badge">
                {syncSummary.counts.notebooks} {syncSummary.counts.notebooks === 1 ? 'Notebook' : 'Notebooks'} ({syncSummary.counts.notePages} pages)
              </span>
              <span className="lesson-lang-badge">
                {syncSummary.counts.roughWork} Rough Work
              </span>
              <span className="lesson-lang-badge">
                {syncSummary.counts.mathSessions} IMO {syncSummary.counts.mathSessions === 1 ? 'Exam' : 'Exams'}
              </span>
            </div>
            <details style={{ marginTop: '0.15rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, color: 'var(--primary)' }}>
                View synced files ({syncSummary.files.length})
              </summary>
              <ul
                style={{
                  listStyle: 'none',
                  margin: '0.45rem 0 0',
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                  maxHeight: 200,
                  overflowY: 'auto',
                  fontSize: '0.78rem',
                }}
              >
                {syncSummary.files.map((f) => (
                  <li
                    key={f.pathname}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '0.6rem',
                      padding: '0.2rem 0',
                      borderBottom: '1px dashed var(--border)',
                    }}
                  >
                    <code style={{ wordBreak: 'break-all' }}>{f.pathname}</code>
                    <span className="muted" style={{ whiteSpace: 'nowrap' }}>
                      {formatBytes(f.sizeBytes)} · {f.status}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        ) : null}
      </section>
      ) : null}

      <section className="card section" aria-labelledby="privacy">
        <h2 id="privacy" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={19} aria-hidden="true" />
          Privacy &amp; data
        </h2>
        <p className="muted">
          Little Learner stores everything locally on this device. There are no ads, tracking, or
          public profiles.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
          <button type="button" className="btn btn--secondary" onClick={() => void exportData()}>
            <Download size={16} aria-hidden="true" />
            Export my data
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} aria-hidden="true" />
            Import backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={(e) => void handleImportFile(e)}
          />
          <button
            type="button"
            className="btn btn--danger"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 size={16} aria-hidden="true" />
            Delete all local data
          </button>
        </div>
        {importStatus ? (
          <p
            className={importStatus.kind === 'err' ? 'form-error' : 'save-pill'}
            style={{ width: 'fit-content' }}
            role="status"
          >
            {importStatus.text}
          </p>
        ) : null}
      </section>

      {confirmDelete ? (
        <ConfirmDialog
          title="Delete everything on this device?"
          message="All notebooks, drawings, and exam records will be removed. Export first if you want a backup."
          confirmLabel="Delete all data"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => void wipe()}
        />
      ) : null}
    </div>
  );
}
