import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpenText, ChevronRight, Download, Loader2 } from 'lucide-react';
import { BlockRenderer } from '../components/BlockRenderer';
import {
  getLessonBySlug,
  getLessonPage,
  getPageAssets,
  getSubjectBySlug,
  type LessonPageRecord,
  type LessonRecord,
  type SubjectRecord,
} from '../db/lessonDb';
import { exportLessonToZip } from '../services/lessonZip';

export function LessonReaderPage({ subjectSlug: subjectSlugProp }: { subjectSlug?: string } = {}) {
  const { subjectSlug: subjectSlugParam, lessonSlug } = useParams<{
    subjectSlug: string;
    lessonSlug: string;
  }>();
  const subjectSlug = subjectSlugProp ?? subjectSlugParam;

  const [subject, setSubject] = useState<SubjectRecord | null>(null);
  const [lesson, setLesson] = useState<LessonRecord | null>(null);
  const [loadedMeta, setLoadedMeta] = useState(false);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageData, setPageData] = useState<LessonPageRecord | null>(null);
  const [assetUrlMap, setAssetUrlMap] = useState<Record<string, string>>({});
  const [loadingPage, setLoadingPage] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Load subject + lesson metadata
  useEffect(() => {
    if (!subjectSlug || !lessonSlug) return;
    let active = true;

    void (async () => {
      const sub = await getSubjectBySlug(subjectSlug);
      if (!active) return;
      setSubject(sub ?? null);
      if (!sub?.id) {
        setLesson(null);
        setLoadedMeta(true);
        return;
      }
      const les = await getLessonBySlug(sub.id, lessonSlug);
      if (!active) return;
      setLesson(les ?? null);
      setPageNumber(1);
      setLoadedMeta(true);
    })();

    return () => {
      active = false;
    };
  }, [subjectSlug, lessonSlug]);

  // Load current page blocks & diagram asset Object URLs with strict revokeObjectURL cleanup
  useEffect(() => {
    const lessonId = lesson?.id;
    if (!lessonId) return;

    let active = true;
    const createdUrls: string[] = [];

    void (async () => {
      setLoadingPage(true);
      const [pageRow, assets] = await Promise.all([
        getLessonPage(lessonId, pageNumber),
        getPageAssets(lessonId, pageNumber),
      ]);

      if (!active) return;

      const urlMap: Record<string, string> = {};
      for (const asset of assets) {
        const url = URL.createObjectURL(asset.blob);
        createdUrls.push(url);
        urlMap[asset.id] = url;
      }

      setPageData(pageRow ?? null);
      setAssetUrlMap(urlMap);
      setLoadingPage(false);
    })();

    return () => {
      active = false;
      for (const url of createdUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [lesson?.id, pageNumber]);

  // Keyboard Left/Right navigation
  const totalPages = lesson?.pageCount ?? 0;
  useEffect(() => {
    if (totalPages <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        setPageNumber((p) => Math.min(totalPages, p + 1));
      } else if (e.key === 'ArrowLeft') {
        setPageNumber((p) => Math.max(1, p - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [totalPages]);

  if (subjectSlug && lessonSlug && !loadedMeta) {
    return (
      <p className="muted" role="status">
        Loading lesson…
      </p>
    );
  }

  if (!subject || !lesson) {
    return (
      <div className="empty-state">
        <BookOpenText size={28} aria-hidden="true" />
        <p>Lesson not found.</p>
        <Link to={subjectSlug ? `/subjects/${subjectSlug}` : '/subjects'} className="btn btn--primary">
          Back to Subject
        </Link>
      </div>
    );
  }

  return (
    <div className="page lesson-reader-page">
      <header className="editor-topbar lesson-reader-topbar">
        <nav className="lesson-breadcrumb" aria-label="Breadcrumb">
          <Link to="/subjects">Subjects</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link to={`/subjects/${subject.slug}`}>{subject.name}</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{lesson.title}</span>
        </nav>

        <div className="row-actions" style={{ gap: '0.5rem' }}>
          <span className="grade-pill" style={{ marginBottom: 0 }}>
            Page {pageNumber} / {lesson.pageCount}
          </span>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled={exporting}
            onClick={async () => {
              if (!lesson.id) return;
              setExporting(true);
              try {
                await exportLessonToZip(subject.slug, lesson.id);
              } finally {
                setExporting(false);
              }
            }}
            title="Export lesson as portable ZIP for another device"
          >
            {exporting ? (
              <Loader2 size={15} className="spin" aria-hidden="true" />
            ) : (
              <Download size={15} aria-hidden="true" />
            )}
            <span>Export ZIP</span>
          </button>
        </div>
      </header>

      <article className="lesson-reader-card" lang={lesson.language === 'mixed' ? undefined : lesson.language}>
        {loadingPage ? (
          <p className="muted" role="status">
            Loading page {pageNumber}…
          </p>
        ) : (
          <BlockRenderer blocks={pageData?.blocks ?? []} assetUrlMap={assetUrlMap} />
        )}
      </article>

      {lesson.pageCount > 1 ? (
        <nav className="lesson-pager" aria-label="Lesson pages">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            disabled={pageNumber <= 1}
            onClick={() => {
              setPageNumber((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Previous</span>
          </button>

          <div className="lesson-pager__pills">
            {Array.from({ length: lesson.pageCount }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                className={`exam-pill${num === pageNumber ? ' exam-pill--current' : ''}`}
                onClick={() => {
                  setPageNumber(num);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={num === pageNumber ? 'page' : undefined}
                aria-label={`Go to page ${num}`}
              >
                {num}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn--primary btn--sm"
            disabled={pageNumber >= lesson.pageCount}
            onClick={() => {
              setPageNumber((p) => Math.min(lesson.pageCount, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span>Next</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </nav>
      ) : null}
    </div>
  );
}
