const { randomUUID } = require('crypto');
const pinoHttp = require('pino-http');
const logger = require('../utils/logger');

const requestLogger = pinoHttp({
  logger,

  // Always gererate UniqueId
  genReqId: (_req, res) => {
    const id = randomUUID();
    res.setHeader('X-Request-Id', id);
    return id;
  },

  // 5xx -> Error,4xx-> warn and othe code status -> info

  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return 'Error';
    if (res.statusCode >= 400) return 'Warn';
    return 'Info';
  },

  customSuccessMessage: (req, res) =>
    `${req.method} ${req.originalUrl || req.url} ${res.statusCode}`,

  customErrorMessage: (req, res) =>
    `${req.method} ${req.originalUrl || req.url} ${res.statusCode} failed`,

  // userId is only set after authentication (PR-06), so read it when the response finishes.
  customProps: (req) => ({ userId: req.user ? req.user.id : undefined }),

  // Keep log lines small: no headers, no bodies.
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, url: req.originalUrl || req.url }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
});

module.exports = requestLogger;
