const noteRepository = require('../repositories/note.repository');
const { ValidationError } = require('../utils/errors');
const { sanitizeContent } = require('../utils/sanitize');
const { htmlToMarkdown } = require('../utils/htmlToMarkdown');
const { exportDocx, exportPdf } = require('../utils/noteExport');
const { importNoteSchema } = require('../validators/importExport.validator');

const MAX_IMPORT_NOTES = 1000;

const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/** Returns { filename, contentType, body } for the chosen format (json, md, docx or pdf). */
const exportNotes = async (userId, format) => {
  const rows = await noteRepository.findAllForExport(userId);
  const day = new Date().toISOString().slice(0, 10);

  if (format === 'docx') {
    return { filename: `notes-${day}.docx`, contentType: DOCX_TYPE, body: await exportDocx(rows) };
  }

  if (format === 'pdf') {
    return {
      filename: `notes-${day}.pdf`,
      contentType: 'application/pdf',
      body: await exportPdf(rows),
    };
  }

  if (format === 'md') {
    const body = rows
      .map((row) => `# ${row.title}\n\n${htmlToMarkdown(row.content ?? '')}`.trim())
      .join('\n\n---\n\n');
    return { filename: `notes-${day}.md`, contentType: 'text/markdown', body };
  }

  const notes = rows.map((row) => ({
    title: row.title,
    content: row.content ?? '',
    isPinned: row.is_pinned,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
  return {
    filename: `notes-${day}.json`,
    contentType: 'application/json',
    body: JSON.stringify({ version: 1, notes }, null, 2),
  };
};

const parseFile = (buffer) => {
  let data;
  try {
    // Some editors put a byte order mark at the start of the file.
    data = JSON.parse(buffer.toString('utf8').replace(/^\uFEFF/, ''));
  } catch (_error) {
    throw new ValidationError('The file is not valid JSON');
  }

  const items = Array.isArray(data) ? data : data?.notes;
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError('The file does not contain any notes');
  }
  if (items.length > MAX_IMPORT_NOTES) {
    throw new ValidationError(`A file can contain at most ${MAX_IMPORT_NOTES} notes`);
  }
  return items;
};

/** Invalid notes are reported and skipped; the valid ones are saved together or not at all. */
const importNotes = async (userId, buffer) => {
  const valid = [];
  const errors = [];

  parseFile(buffer).forEach((item, index) => {
    const { error, value } = importNoteSchema.validate(item, { stripUnknown: true });
    if (error) {
      errors.push({ index, message: error.details[0].message });
      return;
    }
    const createdAt = value.createdAt ?? new Date();
    valid.push({
      user_id: userId, // always the logged-in user, never taken from the file
      title: value.title,
      content: sanitizeContent(value.content),
      is_pinned: value.isPinned,
      created_at: createdAt,
      updated_at: value.updatedAt ?? createdAt,
    });
  });

  if (valid.length === 0) {
    throw new ValidationError(
      'No valid notes in the file',
      errors.slice(0, 20).map(({ index, message }) => ({ field: `notes.${index}`, message }))
    );
  }

  await noteRepository.createMany(valid);
  return { imported: valid.length, skipped: errors.length, errors: errors.slice(0, 20) };
};

module.exports = { MAX_IMPORT_NOTES, exportNotes, importNotes };
