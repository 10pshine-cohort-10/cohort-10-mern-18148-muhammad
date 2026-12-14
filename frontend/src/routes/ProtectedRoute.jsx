import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Spinner from '../components/common/Spinner.jsx';
import { useAuth } from '../hooks/useAuth.js';

/** Pages for logged-in users only. */
export default function ProtectedRoute() {
  const { user, loading, loggedOut } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner fullScreen label="Loading your session" />;
  if (!user) {
    return <Navigate to="/login" replace state={loggedOut ? null : { from: location }} />;
  }
  return <Outlet />;
}
