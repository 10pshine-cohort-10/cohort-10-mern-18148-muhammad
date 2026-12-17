const multer = require('multer');
const { AppError, ValidationError } = require('../utils/errors');

const MAX_BYTES = 2 * 1024 * 1024;

// Kept in memory: the file is small, is read once and is never written to disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1, fields: 0 },
  fileFilter: (_req, file, callback) => {
    if (file.originalname.toLowerCase().endsWith('.json')) callback(null, true);
    else callback(new ValidationError('Only .json files can be imported'));
  },
}).single('file');

/** Accepts one .json file in the "file" field and turns upload errors into API errors. */
const uploadNotesFile = (req, res, next) => {
  upload(req, res, (error) => {
    if (error instanceof ValidationError) return next(error);
    if (error && error.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('The file is larger than 2 MB', 413, 'PAYLOAD_TOO_LARGE'));
    }
    // Anything else (wrong field name, broken multipart body) is a bad request, not a 500.
    if (error) return next(new ValidationError('Send exactly one file in the "file" field'));
    return next(req.file ? undefined : new ValidationError('Choose a file to import'));
  });
};

module.exports = { uploadNotesFile };
