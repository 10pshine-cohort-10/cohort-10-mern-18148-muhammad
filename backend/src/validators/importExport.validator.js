const Joi = require('joi');

const EXPORT_FORMATS = ['json', 'md', 'docx', 'pdf'];

const exportQuerySchema = Joi.object({
  format: Joi.string()
    .valid(...EXPORT_FORMATS)
    .default('json'),
});

/** One note inside an import file. Unknown fields are ignored. */
const importNoteSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).required(),
  content: Joi.string().allow('', null).max(100000).default(''),
  isPinned: Joi.boolean().default(false),
  createdAt: Joi.date().iso(),
  updatedAt: Joi.date().iso(),
});

module.exports = { EXPORT_FORMATS, exportQuerySchema, importNoteSchema };
