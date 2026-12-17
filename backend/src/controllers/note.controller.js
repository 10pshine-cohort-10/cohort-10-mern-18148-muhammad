const noteService = require('../services/note.service');
const { audit, AUDIT_ACTIONS } = require('../utils/auditLogger');

// req.user is set by the authenticate middleware; the user id never comes from the client.

const list = async (req, res) => {
  const { notes, meta } = await noteService.list(req.user.id, req.query);
  res.status(200).json({ success: true, data: notes, meta });
};

const getOne = async (req, res) => {
  const note = await noteService.getById(req.user.id, req.params.id);
  res.status(200).json({ success: true, data: note });
};

const create = async (req, res) => {
  const note = await noteService.create(req.user.id, req.body);
  audit(req, AUDIT_ACTIONS.NOTE_CREATED, { noteId: note.id });
  res.status(201).json({ success: true, data: note });
};

const update = async (req, res) => {
  const note = await noteService.update(req.user.id, req.params.id, req.body);
  audit(req, AUDIT_ACTIONS.NOTE_UPDATED, { noteId: note.id });
  res.status(200).json({ success: true, data: note });
};

const pin = async (req, res) => {
  const note = await noteService.setPinned(req.user.id, req.params.id, req.body.isPinned);
  audit(req, AUDIT_ACTIONS.NOTE_UPDATED, { noteId: note.id });
  res.status(200).json({ success: true, data: note });
};

const remove = async (req, res) => {
  await noteService.remove(req.user.id, req.params.id);
  audit(req, AUDIT_ACTIONS.NOTE_DELETED, { noteId: req.params.id });
  res.status(204).send();
};

module.exports = { list, getOne, create, update, pin, remove };
