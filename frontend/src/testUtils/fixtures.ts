import type { User } from '../types/auth';
import type { Note, NotesPage, PageMeta } from '../types/note';

export const user: User = {
  id: 1,
  name: 'Ali Raza',
  email: 'ali@example.com',
  createdAt: '2026-01-15T10:00:00.000Z',
};

export const note = (overrides: Partial<Note> = {}): Note => ({
  id: 1,
  title: 'Shopping',
  content: '<p>Milk and eggs</p>',
  updatedAt: new Date().toISOString(),
  ...overrides,
});

export const page = (notes: Note[], meta: Partial<PageMeta> = {}): NotesPage => ({
  notes,
  meta: { page: 1, limit: 9, total: notes.length, totalPages: 1, ...meta },
});

/** An error shaped like an axios error from our API. */
export const apiError = (
  status: number,
  message: string,
  details?: { field: string; message: string }[]
) =>
  Object.assign(new Error(message), {
    response: { status, data: { error: { message, details } } },
  });
