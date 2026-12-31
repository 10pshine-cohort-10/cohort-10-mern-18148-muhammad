import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from './EmptyState';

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
  return ( <>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight break-words">{title}</h1>
      <EmptyState title="Coming soon" description={description} />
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
    </>
  );
}
