import EmptyState from './EmptyState.jsx';

/** Temporary body for pages that are built in later PRs. Delete when the last page is real. */
export default function PlaceholderPage({ title, description }) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight break-words">{title}</h1>
      <EmptyState title="Coming soon" description={description} />
    </>
  );
}
