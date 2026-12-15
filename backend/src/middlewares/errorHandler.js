const { STATUS_CODES } = require('http');
const logger = require('../utils/logger');
const { AppError, ValidationError, UnauthorizedError, ConflictError } = require('../utils/errors');

const JWT_ERRORS = ['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'];

// Convert any thrown value into an AppError that is safe to show to the client.
const normalizeError = (err) => {
  if (err instanceof AppError) return err;

  // Handle MySQL and PostgreSQL duplicate entry errors.
  if (['ER_DUP_ENTRY', '23505'].includes(err?.code)) {
    return new ConflictError();
  }

  // Handle JWT authentication errors.
  if (JWT_ERRORS.includes(err?.name)) {
    return new UnauthorizedError('Invalid or expired token');
  }

  // Handle malformed JSON requests.
  if (err?.type === 'entity.parse.failed') {
    return new ValidationError('Malformed JSON body');
  }

  // Handle oversized request bodies.
  if (err?.type === 'entity.too.large') {
    return new AppError('Request body is too large', 413, 'PAYLOAD_TOO_LARGE');
  }

  // Handle unsupported charset and content encoding.
  if (['charset.unsupported', 'encoding.unsupported'].includes(err?.type)) {
    return new AppError('Unsupported media type', 415, 'UNSUPPORTED_MEDIA_TYPE');
  }

  // Preserve other client-error statuses set by middleware (for example a
  // malformed gzip body from body-parser). Use the standard HTTP status text,
  // never err.message, so internal details cannot leak.
  const status = err?.status ?? err?.statusCode;
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    const message = STATUS_CODES[status] || 'Bad Request';
    const code = message.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
    return new AppError(message, status, code);
  }

  // Handle unexpected errors.
  return new AppError('Something went wrong', 500, 'INTERNAL_ERROR');
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const error = normalizeError(err);
  const log = req.log || logger;

  if (error.statusCode >= 500) {
    // Pick fields on purpose: database errors may contain sensitive information.
    const safeErr = {
      type: err?.name,
      code: err?.code,
      message: err?.sqlMessage ? 'Database error' : err?.message,
      stack: err?.sqlMessage ? undefined : err?.stack,
    };

    log.error({ err: safeErr, requestId: req.id }, 'Request failed');
  } else {
    // Never log raw parser messages because they may contain request body data.
    log.warn(
      {
        code: error.code,
        statusCode: error.statusCode,
        requestId: req.id,
      },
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
