import type { Note } from '../types/note';

// Reads display fields from a note, accepting camelCase or snake_case API names.
export function noteFields(note: Note) {
  const raw = note as unknown as Record<string, unknown>;
  const content = String(raw.content ?? raw.body ?? '');
  return {
    preview: content
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
    createdAt: String(raw.createdAt ?? raw.created_at ?? ''),
    updatedAt: String(raw.updatedAt ?? raw.updated_at ?? ''),
    pinned: Boolean(raw.pinned ?? raw.isPinned ?? raw.is_pinned),
  };
}
