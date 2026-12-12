// The access token lives only in memory: it is gone when the tab closes or reloads, and no
// script injected into the page can read it from localStorage. Staying logged in across
// reloads is done by the httpOnly refresh cookie (see context/AuthContext.jsx).

let accessToken = null;
const sessionExpiredListeners = new Set();

export const getAccessToken = () => accessToken;

export const setAccessToken = (token) => {
  accessToken = token;
};

/** Registers a callback for "the session is over, send the user to the login page". */
export const onSessionExpired = (listener) => {
  sessionExpiredListeners.add(listener);
  return () => sessionExpiredListeners.delete(listener);
};

export const notifySessionExpired = () => {
  sessionExpiredListeners.forEach((listener) => listener());
};
