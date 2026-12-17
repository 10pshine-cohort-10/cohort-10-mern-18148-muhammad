const { Router } = require('express');
const noteController = require('../controllers/note.controller');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/asyncHandler');
const importExportController = require('../controllers/importExport.controller');
const { uploadNotesFile } = require('../middlewares/upload');
const { exportQuerySchema } = require('../validators/importExport.validator');
const {
  createNoteSchema,
  updateNoteSchema,
  noteIdParamSchema,
  listNotesQuerySchema,
  pinNoteSchema,
} = require('../validators/note.validator');

const router = Router();

// Every notes route requires a logged-in user.
router.use(authenticate);

router.get('/', validate(listNotesQuerySchema, 'query'), asyncHandler(noteController.list));
router.post('/', validate(createNoteSchema), asyncHandler(noteController.create));
router.get(
  '/export',
  validate(exportQuerySchema, 'query'),
  asyncHandler(importExportController.exportNotes)
);
router.post('/import', uploadNotesFile, asyncHandler(importExportController.importNotes));
router.get('/:id', validate(noteIdParamSchema, 'params'), asyncHandler(noteController.getOne));
router.put(
  '/:id',
  validate(noteIdParamSchema, 'params'),
  validate(updateNoteSchema),
  asyncHandler(noteController.update)
);
router.patch(
  '/:id/pin',
  validate(noteIdParamSchema, 'params'),
  validate(pinNoteSchema),
  asyncHandler(noteController.pin)
);
router.delete('/:id', validate(noteIdParamSchema, 'params'), asyncHandler(noteController.remove));

module.exports = router;
