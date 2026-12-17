const Joi = require('joi');

const MAX_CONTENT_LENGTH = 100000; // about 100 KB of HTML
const MAX_INT4 = 2147483647; // ids are PostgreSQL integers; larger values would cause a database error

const title = Joi.string().trim().min(1).max(200).required().messages({
  'string.empty': 'Title is required',
  'string.min': 'Title is required',
  'string.max': 'Title must be at most 200 characters',
  'any.required': 'Title is required',
});

const content = Joi.string().allow('').max(MAX_CONTENT_LENGTH).messages({
  'string.max': 'Content is too long (maximum 100,000 characters)',
});

const createNoteSchema = Joi.object({ title, content: content.default('') });

// content is optional on update: when omitted, the stored content is left unchanged.
const updateNoteSchema = Joi.object({ title, content });

const noteIdParamSchema = Joi.object({
  id: Joi.number().integer().min(1).max(MAX_INT4).required().messages({
    'number.base': 'Note id must be a number',
    'number.integer': 'Note id must be a whole number',
    'number.min': 'Note id must be a positive number',
    'number.max': 'Note id is out of range',
  }),
});

const listNotesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).max(100000).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  search: Joi.string().trim().max(100).allow(''),
  sort: Joi.string().valid('updated_at', 'created_at', 'title').default('updated_at'),
  order: Joi.string().valid('asc', 'desc').default('desc'),
  from: Joi.date().iso(),
  to: Joi.date()
    .iso()
    .when('from', { is: Joi.exist(), then: Joi.date().min(Joi.ref('from')) })
    .messages({ 'date.min': 'to must not be before from' }),
});

const pinNoteSchema = Joi.object({ isPinned: Joi.boolean().required() });

module.exports = {
  createNoteSchema,
  updateNoteSchema,
  noteIdParamSchema,
  listNotesQuerySchema,
  pinNoteSchema,
};
