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

const card = 'rounded-xl border border-slate-200 bg-white p-5 shadow-sm';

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
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>

      <section className={`${card} flex items-center gap-4`}>
        <span
          aria-hidden="true"
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xl font-semibold text-brand-700"
        >
          {getInitials(user.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{user.name}</p>
          <p className="truncate text-sm text-slate-600">{user.email}</p>
        </div>
      </section>

      <section className={card}>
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
        {stats.failed && <p className="mt-2 text-sm text-red-600">Could not load note details.</p>}
      </section>

      <section className={card}>
        <EditNameForm />
      </section>

      <Button variant="secondary" loading={loggingOut} onClick={handleLogout} className="w-full">
        Log out
      </Button>
    </div>
  );
}
