import type { SortField, SortOrder } from '../../types/note.ts';

const OPTIONS: { label: string; sort: SortField; order: SortOrder }[] = [
  { label: 'Recently updated', sort: 'updated_at', order: 'desc' },
  { label: 'Least recently updated', sort: 'updated_at', order: 'asc' },
  { label: 'Newest first', sort: 'created_at', order: 'desc' },
  { label: 'Oldest first', sort: 'created_at', order: 'asc' },
  { label: 'Title A–Z', sort: 'title', order: 'asc' },
  { label: 'Title Z–A', sort: 'title', order: 'desc' },
];

interface SortSelectProps {
  sort: SortField;
  order: SortOrder;
  onChange: (next: { sort: SortField; order: SortOrder }) => void;
}

export default function SortSelect({ sort, order, onChange }: SortSelectProps) {
  return (
    <select
      aria-label="Sort notes"
      value={`${sort}:${order}`}
      onChange={(event) => {
        const [nextSort, nextOrder] = event.target.value.split(':');
        onChange({ sort: nextSort as SortField, order: nextOrder as SortOrder });
      }}
      className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-2 focus:outline-brand-600"
    >
      {OPTIONS.map((option) => (
        <option key={option.label} value={`${option.sort}:${option.order}`}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
