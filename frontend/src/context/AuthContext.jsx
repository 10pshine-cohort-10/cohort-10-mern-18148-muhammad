import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import * as authApi from '../api/auth.api.js';
import { onSessionExpired, setAccessToken } from '../api/tokenStore.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';
import { AuthContext } from './authContextObject.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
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
        if (!cancelled && error.response?.status !== 401) {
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

  const startSession = useCallback(({ user: nextUser, accessToken }) => {
    setAccessToken(accessToken);
    setLoggedOut(false);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (values) => startSession(await authApi.login(values)),
    [startSession]
  );

  const signup = useCallback(
    async (values) => startSession(await authApi.signup(values)),
    [startSession]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // If the server could not be reached, the cookie is still valid: stay logged in.
      if (error.response?.status !== 401) throw error;
    }
    setAccessToken(null);
    setLoggedOut(true);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, loggedOut, login, signup, logout }),
    [user, loading, loggedOut, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
