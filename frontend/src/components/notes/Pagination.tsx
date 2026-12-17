import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const button =
  'inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold transition hover:border-indigo-300 hover:bg-indigo-50 disabled:pointer-events-none disabled:opacity-40';

export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-5 flex flex-wrap items-center justify-end gap-3">
      <span className="text-sm text-slate-500">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className={button}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        Prev
      </button>
      <button
        type="button"
        className={button}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
