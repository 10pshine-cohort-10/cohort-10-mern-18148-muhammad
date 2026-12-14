import type { Note, NoteInput, NotesPage, PageMeta } from '../types/note';
import client from './client';

interface GetNotesParams {
  page?: number;
  limit?: number;
}

/** One page of the user's notes: { notes, meta: { page, limit, total, totalPages } }. */
export const getNotes = async ({
  page = 1,
  limit = 9,
}: GetNotesParams = {}): Promise<NotesPage> => {
  const response = await client.get<{ data: Note[]; meta: PageMeta }>('/notes', {
    params: { page, limit },
  });
  return { notes: response.data.data, meta: response.data.meta };
};

export const getNote = async (id: number | string) => {
  const response = await client.get<{ data: Note }>(`/notes/${id}`);
  return response.data.data;
};

export const createNote = async ({ title, content }: NoteInput) => {
  const response = await client.post<{ data: Note }>('/notes', { title, content });
  return response.data.data;
};

export const updateNote = async (id: number, { title, content }: NoteInput) => {
  const response = await client.put<{ data: Note }>(`/notes/${id}`, { title, content });
  return response.data.data;
};

export const deleteNote = async (id: number) => {
  await client.delete(`/notes/${id}`);
};
