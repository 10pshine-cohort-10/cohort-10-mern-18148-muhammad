import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import Button from '../components/common/Button';
import { buttonClasses } from '../components/common/buttonClasses';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import FilterBar from '../components/notes/FilterBar';
import ImportExportMenu from '../components/notes/ImportExportMenu';
import NoteList, { NoteListSkeleton } from '../components/notes/NoteList';
import Pagination from '../components/notes/Pagination';
import { useCurrentUser } from '../hooks/useAuth';
import { useNotes } from '../hooks/useNotes';
import { useSocketEvent } from '../hooks/useSocket';
import type { Note, NoteFilters } from '../types/note';
import { getErrorMessage } from '../utils/getErrorMessage';
import { readFilters, toApiQuery, toSearchParams } from '../utils/noteFilters';

const createLink = (
  <Link
    to="/notes/new"
    className={`${buttonClasses('secondary')} shadow-md shadow-indigo-900/20 transition hover:-translate-y-0.5`}
  >
    <Plus className="h-4 w-4" aria-hidden="true" />
    Create Note
  </Link>
);

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export default function DashboardPage() {
  const user = useCurrentUser();
  // Page, search, sort and dates live in the URL, so reload and the Back button keep them.
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(searchParams.get('page') ?? '', 10) || 1);
  const filters = readFilters(searchParams);
  const filtered = Boolean(filters.search || filters.from || filters.to);
  const { notes, meta, loading, error, refetch, removeNote, togglePin } = useNotes(
    toApiQuery(filters, page)
  );
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  // Live updates: reload the list when a note changes in another tab or on another device.
  useSocketEvent('note:created', refetch);
  useSocketEvent('note:updated', refetch);
  useSocketEvent('note:deleted', refetch);

  const total = meta?.total ?? 0;
  // A page past the end (for example after deleting its last note) is not "no notes".
  const pageIsEmpty = !loading && !error && notes.length === 0 && total > 0;

  useEffect(() => {
    if (pageIsEmpty && page > 1 && meta) {
      const lastPage = Math.max(1, Math.min(page - 1, meta.totalPages));
      setSearchParams(toSearchParams(readFilters(searchParams), lastPage), { replace: true });
    }
  }, [pageIsEmpty, page, meta, searchParams, setSearchParams]);

  // Any change of filters goes back to page 1. Typing does not fill the browser history.
  const changeFilters = (changes: Partial<NoteFilters>) => {
    setSearchParams(toSearchParams({ ...filters, ...changes }), { replace: 'search' in changes });
  };

  const handleTogglePin = async (note: Note) => {
    try {
      await togglePin(note);
    } catch (pinError) {
      toast.error(getErrorMessage(pinError, 'Could not pin the note.'));
    }
  };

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
    if (total === 0 && filtered) {
      const title = filters.search ? `No results for "${filters.search}"` : 'No results';
      return <EmptyState title={title} description="Try a different search or date range." />;
    }
    if (total === 0) {
      return <EmptyState title="No notes yet" description="Create your first one." />;
    }
    return (
      <NoteList
        notes={notes}
        onDelete={setNoteToDelete}
        onTogglePin={handleTogglePin}
        highlight={filters.search}
      />
    );
  };

  return (
    <>
      {/* Banner: the heading and the welcome line keep their original text. */}
      <section className="mb-6 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-indigo-100">{getGreeting()}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">My notes</h1>
            <p className="mt-2 text-sm break-words text-indigo-100">
              Welcome, {user.name}.
              {!loading &&
                !error &&
                (filtered
                  ? ` ${total} matching ${total === 1 ? 'note' : 'notes'}.`
                  : ` You have ${total} ${total === 1 ? 'note' : 'notes'}.`)}
            </p>
          </div>
          {createLink}
        </div>
      </section>

      {/* Search, filters and import/export in one card */}
      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
            Find & manage
          </h2>
          <ImportExportMenu onImported={refetch} />
        </div>
        <FilterBar filters={filters} onChange={changeFilters} />
      </section>

      {renderNotes()}

      {!loading && !error && (
        <Pagination
          page={page}
          totalPages={meta?.totalPages ?? 1}
          onChange={(next) => setSearchParams(toSearchParams(filters, next))}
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
