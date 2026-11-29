import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { NoteEditorPage } from './pages/NoteEditorPage';
import { NotesListPage } from './pages/NotesPage';
import { MathSessionPage } from './pages/MathSessionPage';
import { MathSummaryPage } from './pages/MathSummaryPage';
import { MathTopicsPage } from './pages/MathPage';
import { SpellBeeSessionPage } from './pages/SpellBeeSessionPage';
import { SpellBeeTopicsPage } from './pages/SpellBeeTopicsPage';
import { SpellBeeMonthsPage } from './pages/SpellBeeMonthsPage';
import { EnglishSubjectPage } from './pages/EnglishSubjectPage';
import { SubjectPlaceholderPage, SubjectsPage } from './pages/SubjectsPage';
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
          <Route path="subjects/english" element={<EnglishSubjectPage />} />
          <Route path="subjects/english/spell-bee" element={<SpellBeeMonthsPage />} />
          <Route path="subjects/english/spell-bee/november" element={<SpellBeeTopicsPage />} />
          <Route path="subjects/english/spell-bee/november/:set" element={<SpellBeeSessionPage />} />
          <Route path="subjects/:subjectId" element={<SubjectPlaceholderPage />} />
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
