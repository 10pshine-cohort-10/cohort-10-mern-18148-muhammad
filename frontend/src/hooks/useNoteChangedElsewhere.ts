import { useState } from 'react';
import { useSocketEvent } from './useSocket';

export type NoteChange = 'updated' | 'deleted';

/**
 * Tells the editor when the note it shows was changed or deleted in another tab or device.
 * `isIdle` lets the form ignore the echo of its own save.
 */
export const useNoteChangedElsewhere = (
  noteId: number | undefined,
  isIdle: () => boolean = () => true
): NoteChange | null => {
  const [change, setChange] = useState<NoteChange | null>(null);

  const listen = (next: NoteChange) => (payload: { id: number }) => {
    if (noteId === undefined || payload.id !== noteId || !isIdle()) return;
    // A deleted note stays deleted, even if an older "updated" event arrives later.
    setChange((current) => (current === 'deleted' ? current : next));
  };

  useSocketEvent<{ id: number }>('note:updated', listen('updated'));
  useSocketEvent<{ id: number }>('note:deleted', listen('deleted'));

  return change;
};
