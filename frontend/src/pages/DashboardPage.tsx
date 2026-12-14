import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import Button from '../components/common/Button';
import { buttonClasses } from '../components/common/buttonClasses';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import NoteList, { NoteListSkeleton } from '../components/notes/NoteList';
import Pagination from '../components/notes/Pagination';
import { useCurrentUser } from '../hooks/useAuth';
import { useNotes } from '../hooks/useNotes';
import type { Note } from '../types/note';
import { getErrorMessage } from '../utils/getErrorMessage';

const createLink = (
  <Link to="/notes/new" className={buttonClasses()}>
    Create Note
  </Link>
);

export default function DashboardPage() {
  const user = useCurrentUser();
  // The page number lives in the URL, so reload and the Back button keep it.
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(searchParams.get('page') ?? '', 10) || 1);
  const { notes, meta, loading, error, refetch, removeNote } = useNotes(page);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  const total = meta?.total ?? 0;
  // A page past the end (for example after deleting its last note) is not "no notes".
  const pageIsEmpty = !loading && !error && notes.length === 0 && total > 0;

  useEffect(() => {
    if (pageIsEmpty && page > 1) {
      const lastPage = Math.max(1, Math.min(page - 1, meta?.totalPages ?? page - 1));
      setSearchParams({ page: String(lastPage) }, { replace: true });
    }
  }, [pageIsEmpty, page, meta, setSearchParams]);

  const confirmDelete = async () => {
    if (!noteToDelete) return;
    const { id } = noteToDelete;
    setNoteToDelete(null);
    try {
      await removeNote(id);
      toast.success('Note deleted');
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, 'Could not delete the note.'));
    }
  };

  const renderNotes = () => {
    if (loading || pageIsEmpty) return <NoteListSkeleton />;
    if (error) {
      return (
        <div role="alert">
          <EmptyState
            title="Could not load your notes"
            description={getErrorMessage(error)}
            action={<Button onClick={refetch}>Retry</Button>}
          />
        </div>
      );
    }
    if (total === 0) {
      return <EmptyState title="No notes yet" description="Create your first one." />;
    }
    return <NoteList notes={notes} onDelete={setNoteToDelete} />;
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">My notes</h1>
          <p className="text-sm break-words text-slate-600">
            Welcome, {user.name}.
            {!loading && !error && ` You have ${total} ${total === 1 ? 'note' : 'notes'}.`}
          </p>
        </div>
        {createLink}
      </div>

      {renderNotes()}

      {!loading && !error && (
        <Pagination
          page={page}
          totalPages={meta?.totalPages ?? 1}
          onChange={(next) => setSearchParams({ page: String(next) })}
        />
      )}

      <ConfirmDialog
        open={noteToDelete !== null}
        title="Delete note?"
        message={`"${noteToDelete?.title ?? ''}" will be permanently deleted.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setNoteToDelete(null)}
      />
    </>
  );
}
