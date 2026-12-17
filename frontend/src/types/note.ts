export interface Note {
  id: number;
  title: string;
  /** HTML written in the rich text editor. */
  content: string;
  isPinned?: boolean;
  createdAt?: string;
  updatedAt?: string;
  updated_at?: string;
}

/** What the editor sends when it creates or saves a note. */
export interface NoteInput {
  title: string;
  content: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** One page of notes, as returned by getNotes. */
export interface NotesPage {
  notes: Note[];
  meta: PageMeta;
}

export type SortField = 'updated_at' | 'created_at' | 'title';
export type SortOrder = 'asc' | 'desc';

/** The query for GET /notes. */
export interface NoteQuery {
  page?: number;
  limit?: number;
  search?: string;
  sort?: SortField;
  order?: SortOrder;
  from?: string;
  to?: string;
}

/** What the dashboard keeps in the URL. Dates are "YYYY-MM-DD". */
export interface NoteFilters {
  search: string;
  sort: SortField;
  order: SortOrder;
  from: string;
  to: string;
}
