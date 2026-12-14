import axios from 'axios';
import { getAccessToken, notifySessionExpired, setAccessToken } from './tokenStore.js';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// withCredentials lets the browser send and receive the httpOnly refresh-token cookie.
const client = axios.create({ baseURL, withCredentials: true });

// A separate instance for the refresh call, so it never goes through the interceptors below
// (otherwise a failing refresh would try to refresh itself forever).
const refreshClient = axios.create({ baseURL, withCredentials: true });

// These endpoints answer 401 for reasons a refresh cannot fix (wrong password, no cookie).
const NO_REFRESH_URLS = ['/auth/login', '/auth/signup', '/auth/refresh'];

let refreshPromise = null;

/**
 * Asks the server for a new access token using the refresh cookie and stores it.
 * Calls made while a refresh is already running share that one request, so ten parallel
 * 401 responses cause one refresh, not ten.
 */
export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post('/auth/refresh')
      .then((response) => {
        const { accessToken } = response.data.data;
        setAccessToken(accessToken);
        return accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

client.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let retryRefreshPromise = null;

/**
 * The refresh used when a normal request got 401. It is shared like refreshAccessToken(), and
 * it also handles failure exactly once: if the server refuses the refresh cookie the session
 * is over, so the token is cleared and listeners are told one time (not once per request).
 * A network error is not a refusal: the user stays logged in and can try again.
 */
const refreshForRetry = () => {
  if (!retryRefreshPromise) {
    retryRefreshPromise = refreshAccessToken()
      .catch((refreshError) => {
        if (refreshError.response && refreshError.response.status === 401) {
          setAccessToken(null);
          notifySessionExpired();
        }
        throw refreshError;
      })
      .finally(() => {
        retryRefreshPromise = null;
      });
  }
  return retryRefreshPromise;
};

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response && error.response.status;
    const skipRefresh = !original || NO_REFRESH_URLS.some((url) => original.url?.endsWith(url));

    // Only an expired access token on a normal request is worth one refresh + one retry.
    if (status !== 401 || skipRefresh || original._retried) {
      return Promise.reject(error);
    }
    original._retried = true;

    const token = await refreshForRetry();
    original.headers.Authorization = `Bearer ${token}`;
    return client(original);
  }
);

export default client;
