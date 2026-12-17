import type { NoteFilters } from '../../types/note.ts';
import SearchBar from './SearchBar.tsx';
import SortSelect from './SortSelect.tsx';

interface FilterBarProps {
  filters: NoteFilters;
  onChange: (changes: Partial<NoteFilters>) => void;
}

const dateClasses = 'rounded-md border border-slate-300 bg-white px-2 py-1 text-sm';

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove filter ${label}`}
      className="max-w-full truncate rounded-full bg-brand-100 px-3 py-1 text-sm text-brand-700"
    >
      {label} <span aria-hidden="true">×</span>
    </button>
  );
}

/** Search, sort, date range, and a chip for every active filter. */
export default function FilterBar({ filters, onChange }: FilterBarProps) {
  const { search, sort, order, from, to } = filters;

  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchBar value={search} onSearch={(next) => onChange({ search: next })} />
        <SortSelect sort={sort} order={order} onChange={onChange} />
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
        <label className="flex items-center gap-2">
          Updated from
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => onChange({ from: event.target.value })}
            className={dateClasses}
          />
        </label>
        <label className="flex items-center gap-2">
          to
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => onChange({ to: event.target.value })}
            className={dateClasses}
          />
        </label>
      </div>
      {(search || from || to) && (
        <div className="flex flex-wrap gap-2">
          {search && <Chip label={`Search: ${search}`} onRemove={() => onChange({ search: '' })} />}
          {from && <Chip label={`From ${from}`} onRemove={() => onChange({ from: '' })} />}
          {to && <Chip label={`To ${to}`} onRemove={() => onChange({ to: '' })} />}
        </div>
      )}
    </div>
  );
}
