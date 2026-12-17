import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface PlaceholderPageProps {
  title: string;
  description: string;
  links?: { to: string; label: string }[];
  children?: ReactNode;
}

/** Temporary body for pages that are built in later PRs. Delete when the last page is real. */
export default function PlaceholderPage({
  title,
  description,
  links = [],
  children,
}: PlaceholderPageProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="text-slate-600">{description}</p>
      {links.length > 0 && (
        <nav aria-label="Pages" className="flex flex-wrap gap-3 pt-2 text-sm">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className="text-indigo-600 underline underline-offset-2">
              {label}
            </Link>
          ))}
        </nav>
      )}
      {children}
    </main>
  );
}
