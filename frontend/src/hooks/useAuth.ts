import { useContext } from 'react';
import { AuthContext } from '../context/authContextObject';
import type { User } from '../types/auth';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
};

/** For screens behind <ProtectedRoute>, where a logged-in user always exists. */
export const useCurrentUser = (): User => {
  const { user } = useAuth();
  if (!user) throw new Error('useCurrentUser must be used on a page behind <ProtectedRoute>');
  return user;
};
