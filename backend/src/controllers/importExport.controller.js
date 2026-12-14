const importExportService = require('../services/importExport.service');
const { audit, AUDIT_ACTIONS } = require('../utils/auditLogger');

const exportNotes = async (req, res) => {
  const file = await importExportService.exportNotes(req.user.id, req.query.format);
  audit(req, AUDIT_ACTIONS.NOTES_EXPORTED, { format: req.query.format });

  res.attachment(file.filename); // Content-Disposition: attachment
  res.type(file.contentType).send(file.body);
};

const importNotes = async (req, res) => {
  const result = await importExportService.importNotes(req.user.id, req.file.buffer);
  audit(req, AUDIT_ACTIONS.NOTES_IMPORTED, {
    imported: result.imported,
    skipped: result.skipped,
  });

  res.status(200).json({ success: true, data: result });
};

module.exports = { exportNotes, importNotes };
