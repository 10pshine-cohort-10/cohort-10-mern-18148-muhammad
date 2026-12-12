/** The shape of a note in API responses (user_id is never exposed). */
const toPublicNote = (note) => ({
  id: note.id,
  title: note.title,
  content: note.content,
  isPinned: note.is_pinned,
  createdAt: note.created_at,
  updatedAt: note.updated_at,
});

module.exports = toPublicNote;
