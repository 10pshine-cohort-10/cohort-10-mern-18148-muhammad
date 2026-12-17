import { Link } from 'react-router-dom';
import type { Note } from '../../types/note';
import { formatRelativeTime } from '../../utils/formatDate';
import { stripHtml, truncate } from '../../utils/stripHtml';
import Button from '../common/Button';
import { buttonClasses } from '../common/buttonClasses';
import Highlight from './Highlight';

export interface NoteCardProps {
  note: Note;
  onDelete: (note: Note) => void;
  onTogglePin?: (note: Note) => void;
  highlight?: string;
}

export default function NoteCard({ note, onDelete, onTogglePin, highlight }: NoteCardProps) {
  const preview = truncate(stripHtml(note.content));
  const updated = formatRelativeTime(note.updated_at ?? note.updatedAt);

  return (
    <article className="relative flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-brand-600">
      <h2 className="truncate text-base font-semibold">
        {/* The ::after layer makes the whole card clickable with a single real link. */}
        <Link to={`/notes/${note.id}`} className="after:absolute after:inset-0">
          <Highlight text={note.title} query={highlight} />
        </Link>
      </h2>
      <p className="mt-2 flex-1 text-sm break-words text-slate-600">
        <Highlight text={preview || 'No content'} query={highlight} />
      </p>
      {updated && <p className="mt-3 text-xs text-slate-500">Updated {updated}</p>}
      {/* z-[1] keeps these above the card link (and below the sticky header). */}
      <div className="relative z-[1] mt-3 flex flex-wrap justify-end gap-2">
        {onTogglePin && (
          <Button
            variant="secondary"
            aria-label={`${note.isPinned ? 'Unpin' : 'Pin'} ${note.title}`}
            aria-pressed={Boolean(note.isPinned)}
            onClick={() => onTogglePin(note)}
          >
            {note.isPinned ? 'Unpin' : 'Pin'}
          </Button>
        )}
        <Link
          to={`/notes/${note.id}`}
          aria-label={`Edit ${note.title}`}
          className={buttonClasses('secondary')}
        >
          Edit
        </Link>
        <Button
          variant="secondary"
          aria-label={`Delete ${note.title}`}
          onClick={() => onDelete(note)}
        >
          Delete
        </Button>
      </div>
    </article>
  );
}
