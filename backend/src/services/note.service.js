const noteRepository = require('../repositories/note.repository');
const realtime = require('../socket');
const { NotFoundError } = require('../utils/errors');
const { sanitizeContent } = require('../utils/sanitize');
const toPublicNote = require('../utils/toPublicNote');

// Same answer for "does not exist" and "belongs to someone else":
// the API must not reveal which note ids exist.
const NOT_FOUND_MESSAGE = 'Note not found';

// Events go to the owner's other tabs and devices, and only after the database write worked.
const EVENTS = Object.freeze({
  created: 'note:created',
  updated: 'note:updated',
  deleted: 'note:deleted',
});

const create = async (userId, { title, content }) => {
  const note = await noteRepository.create({
    userId,
    title,
    content: sanitizeContent(content),
  });
  const publicNote = toPublicNote(note);
  realtime.emitToUser(userId, EVENTS.created, publicNote);
  return publicNote;
};

const list = async (userId, query) => {
  const { rows, total } = await noteRepository.findAllByUser(userId, query);
  const { page, limit } = query;

  return {
    notes: rows.map(toPublicNote),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getById = async (userId, id) => {
  const note = await noteRepository.findByIdAndUser(id, userId);
  if (!note) throw new NotFoundError(NOT_FOUND_MESSAGE);
  return toPublicNote(note);
};

const update = async (userId, id, { title, content }) => {
  const patch = { title };
  if (content !== undefined) patch.content = sanitizeContent(content);

  const note = await noteRepository.update(id, userId, patch);
  if (!note) throw new NotFoundError(NOT_FOUND_MESSAGE);
  const publicNote = toPublicNote(note);
  realtime.emitToUser(userId, EVENTS.updated, publicNote);
  return publicNote;
};

const setPinned = async (userId, id, isPinned) => {
  const note = await noteRepository.update(id, userId, { is_pinned: isPinned });
  if (!note) throw new NotFoundError(NOT_FOUND_MESSAGE);
  const publicNote = toPublicNote(note);
  realtime.emitToUser(userId, EVENTS.updated, publicNote);
  return publicNote;
};

const remove = async (userId, id) => {
  const deleted = await noteRepository.remove(id, userId);
  if (!deleted) throw new NotFoundError(NOT_FOUND_MESSAGE);
  realtime.emitToUser(userId, EVENTS.deleted, { id: Number(id) });
};

module.exports = { create, list, getById, update, setPinned, remove };
