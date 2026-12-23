import type { AuthSession, LoginInput, SignupInput, User } from '../types/auth';
import client, { refreshAccessToken } from './client';

// Every API answer looks like { success, data }, so each function returns the useful part.
export const signup = async ({ name, email, password }: SignupInput) => {
  const response = await client.post<{ data: AuthSession }>('/auth/signup', {
    name,
    email,
    password,
  });
  return response.data.data; // { user, accessToken }
};

export const login = async ({ email, password }: LoginInput) => {
  const response = await client.post<{ data: AuthSession }>('/auth/login', { email, password });
  return response.data.data; // { user, accessToken }
};

export const logout = async () => {
  await client.post('/auth/logout');
};

export const me = async () => {
  const response = await client.get<{ data: { user: User } }>('/auth/me');
  return response.data.data.user;
};

/** Shared with the 401 interceptor, so only one refresh request runs at a time. */
export const refresh = refreshAccessToken;
