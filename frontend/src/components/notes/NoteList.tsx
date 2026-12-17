import type { Note } from '../../types/note';
import NoteCard from './NoteCard';

const grid = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';

interface NoteListProps {
  notes: Note[];
  onDelete: (note: Note) => void;
}

export default function NoteList({ notes, onDelete }: NoteListProps) {
  return (
    <ul className={grid}>
      {notes.map((note) => (
        <li key={note.id} className="min-w-0">
          <NoteCard note={note} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}

export function NoteListSkeleton() {
  return (
    <div role="status" className={grid}>
      <span className="sr-only">Loading your notes</span>
      {[1, 2, 3, 4, 5, 6].map((key) => (
        <div key={key} aria-hidden="true" className="h-44 animate-pulse rounded-xl bg-slate-200" />
      ))}
    </div>
  );
}
