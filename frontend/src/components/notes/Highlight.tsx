/** Marks every occurrence of `query` inside `text`. Plain strings only, never HTML. */
export default function Highlight({ text, query = '' }: { text: string; query?: string }) {
  if (!query) return <>{text}</>;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // With one capture group, split() puts the matches at the odd positions.
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));

  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <mark key={index} className="bg-amber-200">
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}
