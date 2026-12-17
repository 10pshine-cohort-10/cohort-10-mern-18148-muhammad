import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import * as authApi from '../api/auth.api';
import { onSessionExpired, setAccessToken } from '../api/tokenStore';
import type { AuthSession, LoginInput, SignupInput, User } from '../types/auth';
import { getErrorMessage, getErrorStatus } from '../utils/getErrorMessage';
import { AuthContext, type AuthContextValue } from './authContextObject';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // True after the user pressed "Log out": the next login should not return to the old page.
  const [loggedOut, setLoggedOut] = useState(false);

  // On app load: the refresh cookie (if any) gives us a new access token, then we load the user.
  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      try {
        await authApi.refresh();
        const currentUser = await authApi.me();
        if (!cancelled) setUser(currentUser);
      } catch (error) {
        setAccessToken(null);
        // 401 only means "not logged in". Anything else is worth telling the user.
        if (!cancelled && getErrorStatus(error) !== 401) {
          toast.error(getErrorMessage(error), { id: 'restore-session' });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () =>
      onSessionExpired(() => {
        setUser(null);
        toast.error('Your session has expired. Please log in again.', { id: 'session-expired' });
      }),
    []
  );

  const startSession = useCallback(({ user: nextUser, accessToken }: AuthSession) => {
    setAccessToken(accessToken);
    setLoggedOut(false);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (values: LoginInput) => startSession(await authApi.login(values)),
    [startSession]
  );

  const signup = useCallback(
    async (values: SignupInput) => startSession(await authApi.signup(values)),
    [startSession]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // If the server could not be reached, the cookie is still valid: stay logged in.
      if (getErrorStatus(error) !== 401) throw error;
    }
    setAccessToken(null);
    setLoggedOut(true);
    setUser(null);
  }, []);

  // After a profile change, so the header shows the new name at once.
  const updateUser = useCallback((changes: Partial<User>) => {
    setUser((current) => current && { ...current, ...changes });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, loggedOut, login, signup, logout, updateUser }),
    [user, loading, loggedOut, login, signup, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
