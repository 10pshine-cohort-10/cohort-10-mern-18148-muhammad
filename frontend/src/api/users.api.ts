import type { User } from '../types/auth';
import type { UserStats } from '../types/user';
import client from './client';

/** { totalNotes, lastUpdated } */
export const getStats = async () => {
  const response = await client.get<{ data: UserStats }>('/users/me/stats');
  return response.data.data;
};

export const updateProfile = async ({ name }: { name: string }) => {
  const response = await client.put<{ data: { user: User } }>('/users/me', { name });
  return response.data.data.user;
};
