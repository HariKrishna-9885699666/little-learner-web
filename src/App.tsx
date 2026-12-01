import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { NoteEditorPage } from './pages/NoteEditorPage';
import { NotesListPage } from './pages/NotesPage';
import { MathSessionPage } from './subjects/maths/pages/MathSessionPage';
import { MathSummaryPage } from './subjects/maths/pages/MathSummaryPage';
import { MathTopicsPage } from './subjects/maths/pages/MathPage';
import { SpellBeeSessionPage } from './subjects/english/pages/SpellBeeSessionPage';
import { SpellBeeTopicsPage } from './subjects/english/pages/SpellBeeTopicsPage';
import { SpellBeeMonthsPage } from './subjects/english/pages/SpellBeeMonthsPage';
import { EnglishSubjectPage } from './subjects/english/pages/EnglishSubjectPage';
import { InquiryTopicDetailPage, InquiryTopicsPage } from './subjects/inquiry/pages/InquiryPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { SubjectLessonsPage } from './pages/SubjectLessonsPage';
import { ImportLessonPage } from './pages/ImportLessonPage';
import { LessonReaderPage } from './pages/LessonReaderPage';
import { RoughWorkEditorPage, RoughWorkListPage } from './pages/RoughWorkPage';
import { MyWorkPage } from './pages/MyWorkPage';
import { ParentPage } from './pages/ParentPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="subjects" element={<SubjectsPage />} />
          <Route path="subjects/maths" element={<MathTopicsPage />} />
          <Route path="subjects/inquiry" element={<InquiryTopicsPage />} />
          <Route path="subjects/inquiry/import" element={<ImportLessonPage subjectSlug="inquiry" />} />
          <Route path="subjects/inquiry/lessons/:lessonSlug" element={<LessonReaderPage subjectSlug="inquiry" />} />
          <Route path="subjects/inquiry/:topicId" element={<InquiryTopicDetailPage />} />
          <Route path="subjects/english" element={<EnglishSubjectPage />} />
          <Route path="subjects/english/spell-bee" element={<SpellBeeMonthsPage />} />
          <Route path="subjects/english/spell-bee/november" element={<SpellBeeTopicsPage />} />
          <Route path="subjects/english/spell-bee/november/:set" element={<SpellBeeSessionPage />} />
          <Route path="subjects/:subjectSlug/import" element={<ImportLessonPage />} />
          <Route path="subjects/:subjectSlug/lessons/:lessonSlug" element={<LessonReaderPage />} />
          <Route path="subjects/:subjectSlug/:lessonSlug" element={<LessonReaderPage />} />
          <Route path="subjects/:subjectSlug" element={<SubjectLessonsPage />} />
          {/* Keep /math routes working seamlessly for Maths & IMO exams */}
          <Route path="math" element={<Navigate to="/subjects/maths" replace />} />
          <Route path="math/session/:grade/:section" element={<MathSessionPage />} />
          <Route path="math/summary/:sessionId" element={<MathSummaryPage />} />
          <Route path="spell-bee/topics" element={<Navigate to="/subjects/english/spell-bee/november" replace />} />
          <Route path="spell-bee/session/:set" element={<SpellBeeSessionPage />} />
          <Route path="notes" element={<NotesListPage />} />
          <Route path="notes/page/:pageId" element={<NoteEditorPage />} />
          <Route path="rough" element={<RoughWorkListPage />} />
          <Route path="rough/:pageId" element={<RoughWorkEditorPage />} />
          <Route path="work" element={<MyWorkPage />} />
          <Route path="parent" element={<ParentPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
