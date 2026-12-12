import { useCallback, useEffect, useState } from 'react';
import * as notesApi from '../api/notes.api';
import type { Note, PageMeta } from '../types/note';
import { getErrorStatus } from '../utils/getErrorMessage';

interface NotesState {
  page: number | null;
  version: number;
  notes: Note[];
  meta: PageMeta | null;
  error: unknown;
}

const EMPTY: NotesState = { page: null, version: 0, notes: [], meta: null, error: null };

/** Loads one page of notes and deletes notes from it. */
export const useNotes = (page: number) => {
  const [result, setResult] = useState<NotesState>(EMPTY);
  // Raising the version loads the same page again.
  const [version, setVersion] = useState(0);
  const refetch = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    let cancelled = false; // ignore the answer if the page changed in the meantime

    notesApi
      .getNotes({ page })
      .then(({ notes, meta }) => {
        if (!cancelled) setResult({ page, version, notes, meta, error: null });
      })
      .catch((error: unknown) => {
        if (!cancelled) setResult({ ...EMPTY, page, version, error });
      });

    return () => {
      cancelled = true;
    };
  }, [page, version]);

  // Skeletons for a new page or a retry, but not for the quiet reload after a delete.
  const loading = result.page !== page || Boolean(result.error && result.version !== version);

  /** Removes the card at once, then asks the server. Throws if the server refuses. */
  const removeNote = useCallback(
    async (id: number) => {
      setResult((current) => ({
        ...current,
        notes: current.notes.filter((note) => note.id !== id),
        meta: current.meta && { ...current.meta, total: current.meta.total - 1 },
      }));
      try {
        await notesApi.deleteNote(id);
      } catch (error) {
        // 404 = already deleted (for example in another tab), which is what the user wanted.
        if (getErrorStatus(error) !== 404) throw error;
      } finally {
        refetch(); // fills the gap on this page, or brings the card back after a failure
      }
    },
    [refetch]
  );

  return {
    notes: result.notes,
    meta: result.meta,
    error: result.error,
    loading,
    refetch,
    removeNote,
  };
};
