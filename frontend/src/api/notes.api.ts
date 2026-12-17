import type { Note, NoteInput, NoteQuery, PageMeta } from '../types/note';
import client from './client';

/** One page of the user's notes: { notes, meta: { page, limit, total, totalPages } }. */
export const getNotes = async ({ page = 1, limit = 9, ...filters }: NoteQuery = {}) => {
  const response = await client.get('/notes', { params: { page, limit, ...filters } });
  return {
    notes: response.data.data as Note[],
    meta: response.data.meta as PageMeta,
  };
};

export const getNote = async (id: number | string) => {
  const response = await client.get(`/notes/${id}`);
  return response.data.data as Note;
};

export const createNote = async ({ title, content }: NoteInput) => {
  const response = await client.post('/notes', { title, content });
  return response.data.data as Note;
};

export const updateNote = async (id: number | string, { title, content }: NoteInput) => {
  const response = await client.put(`/notes/${id}`, { title, content });
  return response.data.data as Note;
};

export const deleteNote = async (id: number) => {
  await client.delete(`/notes/${id}`);
};

export const pinNote = async (id: number, isPinned: boolean) => {
  const response = await client.patch(`/notes/${id}/pin`, { isPinned });
  return response.data.data as Note;
};
