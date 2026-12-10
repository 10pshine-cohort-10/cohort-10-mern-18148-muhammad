// @ts-check

const { randomUUID } = require('crypto');
const pinoHttp = require('pino-http');
const logger = require('../utils/logger');

/**
 * Determines the log level based on the HTTP response.
 *
 * @param {import('http').IncomingMessage} _req
 * @param {import('http').ServerResponse} res
 * @param {Error | undefined} err
 * @returns {import('pino').Level}
 */
const customLogLevel = (_req, res, err) => {
  if (err || res.statusCode >= 500) return 'error';
  if (res.statusCode >= 400) return 'warn';
  return 'info';
};

const requestLogger = pinoHttp({
  logger,

  // Always generate a unique ID.
  genReqId: (_req, res) => {
    const id = randomUUID();
    res.setHeader('X-Request-Id', id);
    return id;
  },

  // 5xx -> error, 4xx -> warn, other status codes -> info.
  customLogLevel,

  customSuccessMessage: (req, res) =>
    `${req.method} ${req.originalUrl || req.url} ${res.statusCode}`,

  customErrorMessage: (req, res) =>
    `${req.method} ${req.originalUrl || req.url} ${res.statusCode} failed`,

  // userId is only set after authentication (PR-06).
  // Read it when the response finishes.
  customProps: (req) => ({
    userId: req.user ? req.user.id : undefined,
  }),

  // Keep log lines small: no headers or bodies.
  serializers: {
    req: (req) => ({
      id: req.id,
      method: req.method,
      url: req.originalUrl || req.url,
    }),
    res: (res) => ({
      statusCode: res.statusCode,
    }),
  },
});

module.exports = requestLogger;
