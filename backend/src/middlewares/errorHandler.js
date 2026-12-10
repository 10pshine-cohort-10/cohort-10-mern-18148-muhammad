
const logger = require('../utils/logger');
const {
  AppError,
  ValidationError,
  UnauthorizedError,
  ConflictError,
} = require('../utils/errors');

const JWT_ERRORS = ['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'];

// Convert any thrown value into an AppError that is safe to show to the client.
const normalizeError = (err) => {
  if (err instanceof AppError) return err;

  if (err?.code === 'ER_DUP_ENTRY') return new ConflictError();

  if (JWT_ERRORS.includes(err?.name)) {
    return new UnauthorizedError('Invalid or expired token');
  }

  if (err?.type === 'entity.parse.failed') {
    return new ValidationError('Malformed JSON body');
  }

  if (err?.type === 'entity.too.large') {
    return new AppError(
      'Request body is too large',
      413,
      'PAYLOAD_TOO_LARGE'
    );
  }

  if (['charset.unsupported', 'encoding.unsupported'].includes(err?.type)) {
    return new AppError(
      'Unsupported media type',
      415,
      'UNSUPPORTED_MEDIA_TYPE'
    );
  }

  return new AppError('Something went wrong', 500, 'INTERNAL_ERROR');
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const error = normalizeError(err);
  const log = req.log || logger;

  if (error.statusCode >= 500) {
    // Pick fields on purpose: MySQL errors carry the SQL (with user data).
    const safeErr = {
      type: err?.name,
      code: err?.code,
      message: err?.sqlMessage ? 'Database error' : err?.message,
      stack: err?.sqlMessage ? undefined : err?.stack,
    };

    log.error({ err: safeErr, requestId: req.id }, 'Request failed');
  } else {
    // No raw message here: JSON parse errors can quote the request body.
    log.warn(
      { code: error.code, statusCode: error.statusCode, requestId: req.id },
      'Request rejected'
    );
  }

  const body = {
    code: error.code,
    message: error.message,
    requestId: req.id,
  };

  if (error.details) body.details = error.details;

  if (process.env.NODE_ENV === 'development') {
    body.stack = err?.stack;
  }

  return res.status(error.statusCode).json({
    success: false,
    error: body,
  });
};

module.exports = errorHandler;
