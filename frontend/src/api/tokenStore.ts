// The access token lives only in memory: it is gone when the tab closes or reloads, and no
// script injected into the page can read it from localStorage. Staying logged in across
// reloads is done by the httpOnly refresh cookie (see context/AuthContext.tsx).

type SessionExpiredListener = () => void;

let accessToken: string | null = null;
const sessionExpiredListeners = new Set<SessionExpiredListener>();

export const getAccessToken = () => accessToken;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

/** Registers a callback for "the session is over, send the user to the login page". */
export const onSessionExpired = (listener: SessionExpiredListener) => {
  sessionExpiredListeners.add(listener);
  return () => {
    sessionExpiredListeners.delete(listener);
  };
};

export const notifySessionExpired = () => {
  sessionExpiredListeners.forEach((listener) => listener());
};
