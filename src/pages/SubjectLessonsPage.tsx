import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileUp, NotebookPen, PenTool } from 'lucide-react';
import { SubjectLessonsSection } from '../components/SubjectLessonsSection';
import { getSubjectBySlug, type SubjectRecord } from '../db/lessonDb';
import { getSubject } from '../subjects/registry';

export function SubjectLessonsPage() {
  const { subjectSlug } = useParams<{ subjectSlug: string }>();
  const [subject, setSubject] = useState<SubjectRecord | null>(null);
  const [loaded, setLoaded] = useState(false);

  const builtIn = getSubject(subjectSlug);

  useEffect(() => {
    if (!subjectSlug) return;
    let active = true;
    void getSubjectBySlug(subjectSlug).then((row) => {
      if (!active) return;
      setSubject(row ?? null);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [subjectSlug]);

  if (!subjectSlug) {
    return (
      <div className="empty-state">
        <p>Subject not found.</p>
        <Link to="/subjects" className="btn btn--primary">
          Back to Subjects
        </Link>
      </div>
    );
  }

  if (!loaded) {
    return (
      <p className="muted" role="status">
        Loading subject…
      </p>
    );
  }

  if (!subject || !subjectSlug) {
    return (
      <div className="empty-state">
        <p>Subject not found.</p>
        <Link to="/subjects" className="btn btn--primary">
          Back to Subjects
        </Link>
      </div>
    );
  }

  const displayTitle = builtIn?.title ?? subject.name;

  return (
    <div className="page">
      <header className="editor-topbar">
        <Link to="/subjects" className="btn btn--ghost btn--sm">
          <ArrowLeft size={17} aria-hidden="true" />
          Subjects
        </Link>
        <div className="row-actions">
          <Link to="/notes" className="btn btn--ghost btn--sm">
            <NotebookPen size={15} aria-hidden="true" />
            Notes
          </Link>
          <Link to="/rough/new" className="btn btn--ghost btn--sm">
            <PenTool size={15} aria-hidden="true" />
            Rough Work
          </Link>
        </div>
      </header>

      <header className="page-header">
        <div>
          <h1>
            {displayTitle}
            {builtIn?.nativeLabel ? ` (${builtIn.nativeLabel})` : ''}
          </h1>
          <p className="muted">
            {builtIn?.description ??
              'Import scanned textbook chapters as PDFs and read them offline with crisp diagrams and typography.'}
          </p>
        </div>
        <Link to={`/subjects/${subjectSlug}/import`} className="btn btn--primary">
          <FileUp size={17} aria-hidden="true" />
          <span>+ Import PDF Lesson</span>
        </Link>
      </header>

      <SubjectLessonsSection subjectSlug={subjectSlug} subjectTitle={displayTitle} />
    </div>
  );
}
