import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import { NoteListSkeleton } from '../components/notes/NoteList';
import Overview from '../components/notes/Overview';
import { useCurrentUser } from '../hooks/useAuth';
import { useNotes } from '../hooks/useNotes';
import { useSocketEvent } from '../hooks/useSocket';
import { getErrorMessage } from '../utils/getErrorMessage';
import { readFilters, toApiQuery } from '../utils/noteFilters';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const getToday = () =>
  new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

export default function DashboardPage() {
  const user = useCurrentUser();
  const { notes, meta, loading, error, refetch } = useNotes(
    toApiQuery(readFilters(new URLSearchParams()), 1)
  );

  useSocketEvent('note:created', refetch);
  useSocketEvent('note:updated', refetch);
  useSocketEvent('note:deleted', refetch);

  const total = meta?.total ?? 0;

  const renderOverview = () => {
    if (loading) return <NoteListSkeleton />;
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
    return <Overview notes={notes} total={total} />;
  };

  return (
    <>
      <section className="relative isolate mb-5 overflow-hidden rounded-2xl bg-[linear-gradient(120deg,var(--color-teal-600),var(--color-cyan-600)_35%,var(--color-blue-600)_70%,var(--color-violet-600))] px-5 py-6 text-white shadow-lg shadow-blue-600/25 sm:px-8 sm:py-8">
        {/* Decoration only: fine dots, plus two soft glows that drift slowly. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] bg-[size:24px_24px] mask-[linear-gradient(to_right,transparent,black_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 -z-10 size-72 rounded-full bg-violet-300/30 blur-3xl motion-safe:animate-drift"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 -z-10 size-64 rounded-full bg-cyan-300/25 blur-3xl motion-safe:animate-drift [animation-delay:-8s]"
        />

        <p className="text-xs font-semibold tracking-wider text-cyan-50 uppercase">{getToday()}</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight break-words sm:text-3xl">
          {getGreeting()}, {user.name}
        </h1>
        {!loading && !error && (
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium text-white ring-1 ring-white/25 backdrop-blur-sm">
            <span className="size-2 rounded-full bg-amber-300" aria-hidden="true" />
            You have {total} {total === 1 ? 'note' : 'notes'}
          </p>
        )}
      </section>

      {renderOverview()}
    </>
  );
}
