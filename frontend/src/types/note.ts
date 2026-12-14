export interface Note {
  id: number;
  title: string;
  /** HTML written in the rich text editor. */
  content: string;
  updated_at?: string;
  updatedAt?: string;
}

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

export interface NotesPage {
  notes: Note[];
  meta: PageMeta;
}
