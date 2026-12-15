import { Activity, CalendarClock, Clock, FileText, Pin } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Note } from '../../types/note';
import { formatRelativeTime } from '../../utils/formatDate';
import { noteFields } from '../../utils/noteFields';

// No border colour here, each use sets its own (two border colours on one element clash).
const card = 'rounded-2xl border bg-white p-5';
// Big sections: a soft indigo-to-violet wash, a coloured edge line on top, and a light shadow.
const panel = `${card} relative overflow-hidden border-indigo-100 bg-linear-to-br from-indigo-50/80 via-white to-violet-50/70 shadow-sm before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-linear-to-r before:from-indigo-500 before:via-violet-500 before:to-fuchsia-500`;
const panelIcon =
  'flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-600/30';

// Each stat has its own soft tint. Class names are written out in full so Tailwind can find them.
const tones = {
  indigo: {
    card: 'border-indigo-100 from-indigo-50 via-white to-white',
    icon: 'from-indigo-500 to-indigo-700 shadow-indigo-600/30',
  },
  fuchsia: {
    card: 'border-fuchsia-100 from-fuchsia-50 via-white to-white',
    icon: 'from-fuchsia-500 to-fuchsia-700 shadow-fuchsia-600/30',
  },
  sky: {
    card: 'border-sky-100 from-sky-50 via-white to-white',
    icon: 'from-sky-500 to-sky-700 shadow-sky-600/30',
  },
  orange: {
    card: 'border-orange-100 from-orange-50 via-white to-white',
    icon: 'from-orange-400 to-orange-600 shadow-orange-600/30',
  },
};

// Everything here comes from the notes the page has already loaded (the most recent ones).
export default function Overview({ notes, total }: { notes: Note[]; total: number }) {
  const items = notes.map((note) => ({ note, ...noteFields(note) }));

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toDateString();
    return {
      key,
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      count: items.filter((item) => new Date(item.updatedAt).toDateString() === key).length,
    };
  });
  const max = Math.max(1, ...days.map((day) => day.count));
  const thisWeek = days.reduce((sum, day) => sum + day.count, 0);
  const latest = items
    .map((item) => item.updatedAt)
    .sort()
    .at(-1);
  const scope = total > notes.length ? `In your ${notes.length} latest notes` : 'All your notes';

  const stats = [
    {
      label: 'Total notes',
      value: total,
      hint: 'All your notes',
      icon: FileText,
      tone: tones.indigo,
    },
    {
      label: 'Pinned',
      value: items.filter((item) => item.pinned).length,
      hint: scope,
      icon: Pin,
      tone: tones.fuchsia,
    },
    { label: 'Updated this week', value: thisWeek, hint: scope, icon: Clock, tone: tones.sky },
    {
      label: 'Last updated',
      value: formatRelativeTime(latest) || '—',
      hint: 'Most recent change',
      icon: CalendarClock,
      tone: tones.orange,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, tone }) => (
          <div
            key={label}
            className={`${card} flex justify-between gap-3 bg-linear-to-br shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${tone.card}`}
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p
                className={`mt-1 font-bold ${typeof value === 'number' ? 'text-3xl' : 'text-lg leading-9'}`}
              >
                {value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{hint}</p>
            </div>
            <span
              className={`hidden size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-white shadow-md sm:flex ${tone.icon}`}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section className={`${panel} xl:col-span-2`}>
          <div className="flex items-center gap-3">
            <span className={panelIcon}>
              <Activity className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-bold">Notes activity</h2>
              <p className="text-xs text-slate-500">Notes by last update, last 7 days. {scope}.</p>
            </div>
          </div>
          <div className="mt-5 flex h-48 items-end gap-2 sm:h-60 sm:gap-3">
            {days.map((day) => (
              <div
                key={day.key}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs font-semibold">{day.count}</span>
                <div
                  className="w-full max-w-11 rounded-t-lg bg-linear-to-t from-indigo-700 via-indigo-500 to-violet-400 shadow-sm shadow-indigo-600/20"
                  style={{ height: `${(day.count / max) * 75}%` }}
                />
                <span className="text-xs text-slate-500">{day.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={panel}>
          <div className="mb-3 flex items-center gap-3">
            <span className={panelIcon}>
              <FileText className="size-4" aria-hidden="true" />
            </span>
            <h2 className="font-bold">Recent notes</h2>
          </div>
          <ul className="divide-y divide-indigo-100/70">
            {items.slice(0, 5).map(({ note, preview, updatedAt }) => (
              <li key={note.id}>
                <Link
                  to={`/notes/${note.id}`}
                  className="-mx-2 flex justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-linear-to-r hover:from-indigo-100/70 hover:to-transparent motion-reduce:transition-none"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{note.title}</span>
                    <span className="block truncate text-xs text-slate-500">{preview}</span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">
                    {formatRelativeTime(updatedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
