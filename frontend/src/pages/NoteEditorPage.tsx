import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getNote } from '../api/notes.api';
import Button from '../components/common/Button';
import { buttonClasses } from '../components/common/buttonClasses';
import EmptyState from '../components/common/EmptyState';
import Spinner from '../components/common/Spinner';
import NoteForm from '../components/editor/NoteForm';
import type { Note } from '../types/note';
import { getErrorMessage, getErrorStatus } from '../utils/getErrorMessage';

interface LoadResult {
  attempt?: number;
  note?: Note;
  error?: unknown;
}

function ExistingNote({ id }: { id: string }) {
  const [result, setResult] = useState<LoadResult>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getNote(id)
      .then((note) => {
        if (!cancelled) setResult({ attempt, note });
      })
      .catch((error: unknown) => {
        if (!cancelled) setResult({ attempt, error });
      });
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  if (result.attempt !== attempt) {
    return (
      <div className="flex justify-center py-12 text-brand-600">
        <Spinner label="Loading note" />
      </div>
    );
  }

  if (result.error) {
    // 404 also covers someone else's note; 400 is an id that is not a number.
    const status = getErrorStatus(result.error);
    const notFound = status === 400 || status === 404;
    return (
      <div role="alert">
        <EmptyState
          title={notFound ? 'Note not found' : 'Could not load the note'}
          description={notFound ? 'It does not exist.' : getErrorMessage(result.error)}
          action={
            <div className="flex gap-3">
              {!notFound && <Button onClick={() => setAttempt(attempt + 1)}>Retry</Button>}
              <Link to="/" className={buttonClasses('secondary')}>
                Back to notes
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return <NoteForm note={result.note} />;
}

// One page serves both /notes/new and /notes/:id.
export default function NoteEditorPage() {
  const { id } = useParams();
  // The key gives every note a fresh form, so nothing leaks from one note to another.
  return id ? <ExistingNote key={id} id={id} /> : <NoteForm key="new" />;
}
