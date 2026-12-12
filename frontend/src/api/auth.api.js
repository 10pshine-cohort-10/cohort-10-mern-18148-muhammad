import client, { refreshAccessToken } from './client.js';

// Every API answer looks like { success, data }, so each function returns the useful part.
export const signup = async ({ name, email, password }) => {
  const response = await client.post('/auth/signup', { name, email, password });
  return response.data.data; // { user, accessToken }
};

export const login = async ({ email, password }) => {
  const response = await client.post('/auth/login', { email, password });
  return response.data.data; // { user, accessToken }
};

export const logout = async () => {
  await client.post('/auth/logout');
};

export const me = async () => {
  const response = await client.get('/auth/me');
  return response.data.data.user;
};

/** Shared with the 401 interceptor, so only one refresh request runs at a time. */
export const refresh = refreshAccessToken;
