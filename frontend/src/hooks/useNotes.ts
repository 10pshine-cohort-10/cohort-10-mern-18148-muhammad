import { useCallback, useEffect, useState } from 'react';
import * as notesApi from '../api/notes.api';
import type { Note, NoteQuery, PageMeta } from '../types/note';
import { getErrorStatus } from '../utils/getErrorMessage';

interface NotesState {
  key: string | null;
  version: number;
  notes: Note[];
  meta: PageMeta | null;
  error: unknown;
}

const EMPTY: NotesState = { key: null, version: 0, notes: [], meta: null, error: null };

/** Loads one page of notes (with search and filters) and changes notes on it. */
export const useNotes = (query: NoteQuery) => {
  // A string, so that an equal query object on the next render does not load again.
  const key = JSON.stringify(query);
  const [result, setResult] = useState<NotesState>(EMPTY);
  // Raising the version loads the same page again.
  const [version, setVersion] = useState(0);
  const refetch = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    let cancelled = false; // ignore the answer if the query changed in the meantime

    notesApi
      .getNotes(JSON.parse(key) as NoteQuery)
      .then(({ notes, meta }) => {
        if (!cancelled) setResult({ key, version, notes, meta, error: null });
      })
      .catch((error: unknown) => {
        if (!cancelled) setResult({ ...EMPTY, key, version, error });
      });

    return () => {
      cancelled = true;
    };
  }, [key, version]);

  // Skeletons for a new query or a retry, but not for the quiet reload after a delete.
  const loading = result.key !== key || Boolean(result.error && result.version !== version);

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

  /** Pins or unpins, then reloads because the order changes. */
  const togglePin = useCallback(
    async (note: Note) => {
      await notesApi.pinNote(note.id, !note.isPinned);
      refetch();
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
    togglePin,
  };
};
