import { type ReactNode, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getStats } from '../api/users.api';
import Button from '../components/common/Button';
import EditNameForm from '../components/profile/EditNameForm';
import { useAuth, useCurrentUser } from '../hooks/useAuth';
import type { UserStats } from '../types/user';
import { formatDate, formatRelativeTime } from '../utils/formatDate';
import { getErrorMessage } from '../utils/getErrorMessage';
import { getInitials } from '../utils/getInitials';

const card = 'rounded-2xl border border-slate-200 bg-white p-5';

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

interface StatsState {
  loading?: boolean;
  data?: UserStats;
  failed?: boolean;
}

export default function ProfilePage() {
  const user = useCurrentUser();
  const { logout } = useAuth();
  const [stats, setStats] = useState<StatsState>({ loading: true });
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getStats()
      .then((data) => {
        if (!cancelled) setStats({ data });
      })
      .catch(() => {
        if (!cancelled) setStats({ failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout(); // ProtectedRoute then sends the user to /login
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoggingOut(false);
    }
  };

  const fallback = stats.loading ? 'Loading…' : '—';

  return (
    <div className="grid items-start gap-4 xl:grid-cols-3">
      <h1 className="sr-only">Profile</h1>

      <section className={`${card} flex flex-col items-center gap-3 text-center`}>
        <span
          aria-hidden="true"
          className="flex size-24 items-center justify-center rounded-full bg-indigo-100 text-3xl font-extrabold text-indigo-700"
        >
          {getInitials(user.name)}
        </span>
        <div className="w-full min-w-0">
          <p className="truncate text-xl font-bold">{user.name}</p>
          <p className="truncate text-sm text-slate-600">{user.email}</p>
        </div>
        <Button variant="secondary" loading={loggingOut} onClick={handleLogout} className="w-full">
          Log out
        </Button>
      </section>

      <div className="space-y-4 xl:col-span-2">
        <section className={card}>
          <h2 className="mb-2 font-bold">Account details</h2>
          <dl className="divide-y divide-slate-100">
            <Detail
              label="Member since"
              value={formatDate(user.created_at ?? user.createdAt) || '—'}
            />
            <Detail label="Total notes" value={stats.data?.totalNotes ?? fallback} />
            <Detail
              label="Last note updated"
              value={formatRelativeTime(stats.data?.lastUpdated) || fallback}
            />
          </dl>
          {stats.failed && (
            <p className="mt-2 text-sm text-red-600">Could not load note details.</p>
          )}
        </section>

        <section className={card}>
          <EditNameForm />
        </section>
      </div>
    </div>
  );
}
