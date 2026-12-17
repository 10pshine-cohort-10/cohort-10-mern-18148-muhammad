import { Check, FileText, Pin, Search, Share } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import '../layout/theme.css';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  serverError?: string;
  footer: { text: string; to: string; label: string; state?: unknown };
  children: ReactNode;
}

const features = [
  { icon: Search, text: 'Search, sort and filter by date to find any note in seconds.' },
  { icon: Pin, text: 'Pin the notes you need most, so they always stay on top.' },
  { icon: Share, text: 'Export to Word, PDF or Markdown whenever you need a copy.' },
];

const motion = (tilt: string, delay: string) =>
  ({ '--tilt': tilt, '--delay': delay }) as CSSProperties;

function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3 text-xl font-extrabold">
      <span
        className={`flex size-10 items-center justify-center rounded-xl ${
          light ? 'bg-white text-indigo-600' : 'bg-indigo-600 text-white'
        }`}
      >
        <FileText className="size-5" aria-hidden="true" />
      </span>
      Notes App
    </span>
  );
}

/** Decoration only: three notes that float slowly, like a desk covered in notes. */
function FloatingNotes() {
  return (
    <div aria-hidden="true" className="relative mx-auto mt-10 h-64 w-full max-w-md">
      <div
        className="motion-safe:animate-float rotate-(--tilt) [animation-delay:var(--delay)] absolute top-8 left-0 w-56 rounded-2xl bg-white p-5 text-slate-900 shadow-xl"
        style={motion('-4deg', '0s')}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="font-bold">Trip plan</p>
          <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-100 px-2.5 py-1 text-xs font-semibold text-fuchsia-800">
            <Pin className="size-3" />
            Pinned
          </span>
        </div>
        <div className="mt-3 h-2 w-4/5 rounded-full bg-slate-200" />
        <div className="mt-2 h-2 w-3/5 rounded-full bg-slate-200" />
        <p className="mt-4 text-xs text-slate-500">Updated just now</p>
      </div>

      <div
        className="motion-safe:animate-float rotate-(--tilt) [animation-delay:var(--delay)] absolute top-0 right-0 w-52 rounded-2xl bg-indigo-50 p-5 text-slate-900 shadow-xl"
        style={motion('3deg', '-2.5s')}
      >
        <p className="font-bold">To do</p>
        <ul className="mt-3 space-y-2 text-sm">
          {['Send the report', 'Book the room'].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="flex size-4 items-center justify-center rounded bg-indigo-600 text-white">
                <Check className="size-3" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
          <li className="flex items-center gap-2 text-slate-500">
            <span className="size-4 rounded border border-slate-300 bg-white" />
            Call Ali
          </li>
        </ul>
      </div>

      <div
        className="motion-safe:animate-float rotate-(--tilt) [animation-delay:var(--delay)] absolute bottom-0 left-16 w-48 rounded-2xl bg-white p-4 text-slate-900 shadow-xl"
        style={motion('-1.5deg', '-4.5s')}
      >
        <p className="font-bold">Ideas</p>
        <div className="mt-2 h-2 w-full rounded-full bg-slate-200" />
        <div className="mt-2 h-2 w-2/3 rounded-full bg-slate-200" />
      </div>
    </div>
  );
}

/** Login and signup screens: a brand panel on large screens, just the form on phones. */
export default function AuthLayout({
  title,
  subtitle,
  serverError,
  footer,
  children,
}: AuthLayoutProps) {
  return (
    <div className="app-shell min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-indigo-600 p-10 text-white lg:flex xl:p-14">
        {/* Soft dots, so the flat colour has some texture. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] bg-[size:26px_26px]"
        />
        <div
          aria-hidden="true"
          className="motion-safe:animate-drift pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-indigo-400/40 blur-3xl"
        />

        <div className="relative">
          <BrandMark light />
        </div>

        <div className="relative max-w-md">
          <h2 className="text-3xl leading-tight font-extrabold xl:text-4xl">
            Your notes, always within reach.
          </h2>
          <ul className="mt-8 space-y-5">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="pt-2 text-[15px] text-indigo-100">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <FloatingNotes />
        </div>
      </aside>

      <main className="relative isolate flex min-h-screen flex-col justify-center overflow-hidden px-4 py-8 sm:px-8 lg:min-h-0">
        {/* Slow colour clouds behind the form. They are what moves on a phone. */}
        <div
          aria-hidden="true"
          className="motion-safe:animate-drift pointer-events-none absolute -top-24 -right-20 -z-10 size-72 rounded-full bg-indigo-200/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="motion-safe:animate-drift pointer-events-none absolute -bottom-24 -left-20 -z-10 size-80 rounded-full bg-violet-200/50 blur-3xl [animation-delay:-8s]"
        />

        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="mb-8 inline-flex rounded-lg lg:hidden" aria-label="Notes App">
            <BrandMark />
          </Link>

          <div className="motion-safe:animate-rise rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}

            {serverError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {serverError}
              </div>
            )}

            <div className="mt-6">{children}</div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            {footer.text}{' '}
            <Link
              to={footer.to}
              state={footer.state}
              className="font-semibold text-indigo-700 hover:underline"
            >
              {footer.label}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
