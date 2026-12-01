import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  BookOpenText,
  CheckCircle2,
  Download,
  FileUp,
  Loader2,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';
import { ImportConflictModal } from './ImportConflictModal';
import {
  deleteLessonCascade,
  listLessonsBySubjectSlug,
  type LessonLanguage,
  type LessonRecord,
} from '../db/lessonDb';
import {
  checkLessonImportConflict,
  commitLessonZipImport,
  exportLessonToZip,
  parseLessonZip,
  type ConflictResolution,
  type ParsedLessonArchive,
} from '../services/lessonZip';

const LANG_LABEL: Record<LessonLanguage, string> = {
  en: 'English',
  hi: 'हिन्दी',
  te: 'తెలుగు',
  mixed: 'Multilingual',
};

interface Props {
  subjectSlug: string;
  subjectTitle: string;
}

export function SubjectLessonsSection({ subjectSlug, subjectTitle }: Props) {
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [lessons, setLessons] = useState<LessonRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LessonRecord | null>(null);
  const [exportingId, setExportingId] = useState<number | null>(null);
  const [importingZip, setImportingZip] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(
    null,
  );
  const [pendingConflict, setPendingConflict] = useState<{
    archive: ParsedLessonArchive;
    existing: LessonRecord;
  } | null>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const res = await listLessonsBySubjectSlug(subjectSlug);
    setSubjectId(res.subject?.id ?? null);
    setLessons(res.lessons);
    setLoaded(true);
  }, [subjectSlug]);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void listLessonsBySubjectSlug(subjectSlug).then((res) => {
        if (!active) return;
        setSubjectId(res.subject?.id ?? null);
        setLessons(res.lessons);
        setLoaded(true);
      });
    };
    refresh();
    window.addEventListener('ll-learner-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('ll-learner-updated', refresh);
    };
  }, [subjectSlug]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await deleteLessonCascade(deleteTarget.id);
    setDeleteTarget(null);
    await load();
  };

  const handleExportZip = async (lesson: LessonRecord) => {
    if (!lesson.id) return;
    setExportingId(lesson.id);
    setStatusBanner(null);
    try {
      await exportLessonToZip(subjectSlug, lesson.id);
      setStatusBanner({
        kind: 'ok',
        text: `Exported "${lesson.title}" as a portable .zip archive.`,
      });
    } catch (err) {
      setStatusBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not export lesson.',
      });
    } finally {
      setExportingId(null);
    }
  };

  const handleZipFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setStatusBanner(null);
    setImportingZip(true);

    try {
      let targetSubjectId = subjectId;
      if (targetSubjectId === null) {
        const res = await listLessonsBySubjectSlug(subjectSlug);
        targetSubjectId = res.subject?.id ?? null;
        setSubjectId(targetSubjectId);
      }
      if (targetSubjectId === null) {
        throw new Error('Subject not found.');
      }

      const archive = await parseLessonZip(file);
      const existing = await checkLessonImportConflict(targetSubjectId, archive);

      if (existing) {
        setPendingConflict({ archive, existing });
        return;
      }

      const imported = await commitLessonZipImport({
        subjectId: targetSubjectId,
        archive,
        resolution: 'copy',
      });
      await load();
      if (imported) {
        setStatusBanner({
          kind: 'ok',
          text: `Imported "${imported.title}" (${imported.pageCount} pages).`,
        });
      }
    } catch (err) {
      setStatusBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not import lesson archive.',
      });
    } finally {
      setImportingZip(false);
    }
  };

  const handleResolveConflict = async (resolution: ConflictResolution) => {
    const pending = pendingConflict;
    setPendingConflict(null);
    if (!pending || subjectId === null || resolution === 'skip') return;

    setImportingZip(true);
    setStatusBanner(null);
    try {
      const imported = await commitLessonZipImport({
        subjectId,
        archive: pending.archive,
        existingLesson: pending.existing,
        resolution,
      });
      await load();
      if (imported) {
        setStatusBanner({
          kind: 'ok',
          text:
            resolution === 'overwrite'
              ? `Updated "${imported.title}" (${imported.pageCount} pages).`
              : `Imported as "${imported.title}" (${imported.pageCount} pages).`,
        });
      }
    } catch (err) {
      setStatusBanner({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not complete lesson import.',
      });
    } finally {
      setImportingZip(false);
    }
  };

  return (
    <section className="section" aria-labelledby={`lessons-heading-${subjectSlug}`}>
      <div className="section-head">
        <div>
          <h2 id={`lessons-heading-${subjectSlug}`}>Digitized Textbook Lessons</h2>
          <p className="muted" style={{ fontSize: '0.88rem', marginTop: '0.15rem' }}>
            Scanned {subjectTitle} chapters saved locally on this device.
          </p>
        </div>
        <div className="row-actions" style={{ flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled={importingZip}
            onClick={() => zipInputRef.current?.click()}
          >
            {importingZip ? (
              <Loader2 size={15} className="spin" aria-hidden="true" />
            ) : (
              <Archive size={15} aria-hidden="true" />
            )}
            <span>{importingZip ? 'Importing…' : 'Import ZIP'}</span>
          </button>
          <input
            ref={zipInputRef}
            type="file"
            accept=".zip,application/zip"
            style={{ display: 'none' }}
            onChange={(e) => void handleZipFileSelect(e)}
          />
          <Link to={`/subjects/${subjectSlug}/import`} className="btn btn--primary btn--sm">
            <FileUp size={16} aria-hidden="true" />
            <span>+ Import PDF Lesson</span>
          </Link>
        </div>
      </div>

      {statusBanner ? (
        <div
          role="status"
          className={
            statusBanner.kind === 'ok'
              ? 'lesson-status-banner lesson-status-banner--ok'
              : 'lesson-status-banner lesson-status-banner--err'
          }
        >
          {statusBanner.kind === 'ok' ? (
            <CheckCircle2 size={17} aria-hidden="true" />
          ) : (
            <XCircle size={17} aria-hidden="true" />
          )}
          <span>{statusBanner.text}</span>
        </div>
      ) : null}

      {!loaded ? (
        <p className="muted" role="status">
          Loading lessons…
        </p>
      ) : lessons.length === 0 ? (
        <div className="empty-state">
          <BookOpenText size={26} aria-hidden="true" />
          <p>
            No digitized {subjectTitle} lessons yet. Click <strong>+ Import PDF Lesson</strong> to
            digitize a scanned chapter, or <strong>Import ZIP</strong> to load one from another
            device.
          </p>
        </div>
      ) : (
        <ul className="recent-list">
          {lessons.map((lesson) => (
            <li key={lesson.id} className="recent-item">
              <Link
                to={`/subjects/${subjectSlug}/lessons/${lesson.slug}`}
                className="notebook-open-btn"
                style={{ textDecoration: 'none' }}
              >
                <span className="recent-item__badge recent-item__badge--note" aria-hidden="true">
                  <BookOpenText size={19} />
                </span>
                <span className="recent-item__body">
                  <span className="recent-item__title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span>{lesson.title}</span>
                    <span className="lesson-lang-badge">{LANG_LABEL[lesson.language]}</span>
                  </span>
                  <span className="recent-item__meta" style={{ display: 'block' }}>
                    {lesson.pageCount} {lesson.pageCount === 1 ? 'page' : 'pages'} · Updated{' '}
                    {new Date(lesson.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </span>
              </Link>
              <div className="row-actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={exportingId === lesson.id}
                  onClick={() => void handleExportZip(lesson)}
                  aria-label={`Export ${lesson.title} as ZIP`}
                  title="Export portable ZIP for another device"
                >
                  {exportingId === lesson.id ? (
                    <Loader2 size={15} className="spin" aria-hidden="true" />
                  ) : (
                    <Download size={15} aria-hidden="true" />
                  )}
                  <span>ZIP</span>
                </button>
                <button
                  type="button"
                  className="btn btn--danger-ghost btn--icon"
                  onClick={() => setDeleteTarget(lesson)}
                  aria-label={`Delete ${lesson.title}`}
                  title="Delete lesson"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {deleteTarget ? (
        <ConfirmDialog
          title={`Delete "${deleteTarget.title}"?`}
          message="This will permanently remove the lesson, all extracted pages, and all cropped diagrams from this device."
          confirmLabel="Delete lesson"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleConfirmDelete()}
        />
      ) : null}

      {pendingConflict ? (
        <ImportConflictModal
          lessonTitle={pendingConflict.archive.manifest.lesson.title}
          onResolve={(res) => void handleResolveConflict(res)}
        />
      ) : null}
    </section>
  );
}

