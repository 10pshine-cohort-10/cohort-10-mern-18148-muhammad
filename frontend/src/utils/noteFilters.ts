import type { NoteFilters, SortField, SortOrder } from '../types/note.ts';

const SORTS: SortField[] = ['updated_at', 'created_at', 'title'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const DEFAULT_SORT: SortField = 'updated_at';
export const DEFAULT_ORDER: SortOrder = 'desc';

/** Reads the URL. Anything invalid (typed by hand) falls back to the default. */
export const readFilters = (params: URLSearchParams): NoteFilters => {
  const sort = params.get('sort') as SortField;
  const date = (name: string) => {
    const value = params.get(name) ?? '';
    return DATE.test(value) && !Number.isNaN(Date.parse(value)) ? value : '';
  };

  return {
    search: (params.get('q') ?? '').trim().slice(0, 100),
    sort: SORTS.includes(sort) ? sort : DEFAULT_SORT,
    order: params.get('order') === 'asc' ? 'asc' : DEFAULT_ORDER,
    from: date('from'),
    to: date('to'),
  };
};

/** The URL for these filters, leaving out default values. */
export const toSearchParams = (filters: NoteFilters, page = 1): Record<string, string> => {
  const params: Record<string, string> = {};
  if (filters.search) params.q = filters.search;
  if (filters.sort !== DEFAULT_SORT) params.sort = filters.sort;
  if (filters.order !== DEFAULT_ORDER) params.order = filters.order;
  if (filters.from) params.from = filters.from;
  if (filters.to) params.to = filters.to;
  if (page > 1) params.page = String(page);
  return params;
};

/**
 * The query for GET /notes. A day is turned into the start or end of that day in the
 * user's own time zone, so "today" means today where they are.
 */
export const toApiQuery = (filters: NoteFilters, page: number) => {
  const { q, from, to, ...rest } = toSearchParams(filters); // page 1, so no `page` key
  return {
    page,
    ...rest,
    ...(q && { search: q }),
    ...(from && { from: new Date(`${from}T00:00:00`).toISOString() }),
    ...(to && { to: new Date(`${to}T23:59:59.999`).toISOString() }),
  };
};
