import { Route, Routes } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';
import LoginPage from '../pages/LoginPage';
import NoteEditorPage from '../pages/NoteEditorPage';
import NotFound from '../pages/NotFound';
import ProfilePage from '../pages/ProfilePage';
import SignupPage from '../pages/SignupPage';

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
