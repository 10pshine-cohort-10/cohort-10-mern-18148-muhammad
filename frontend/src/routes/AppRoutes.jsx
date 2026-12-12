import { Route, Routes } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import NoteEditorPage from '../pages/NoteEditorPage.jsx';
import NotFound from '../pages/NotFound.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import SignupPage from '../pages/SignupPage.jsx';

// Route protection (logged-in only / logged-out only) is added with the auth state in PR-11.
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/" element={<DashboardPage />} />
      <Route path="/notes/new" element={<NoteEditorPage />} />
      <Route path="/notes/:id" element={<NoteEditorPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
