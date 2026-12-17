const rateLimit = require('express-rate-limit');
const config = require('../config');
const { AppError } = require('../utils/errors');

// Reply in the same JSON error format as every other error (see errorHandler).
const handler = (_req, _res, next) =>
  next(new AppError('Too many requests, please try again later', 429, 'TOO_MANY_REQUESTS'));

/**
 * Builds a per-IP limiter. Exported so tests can create one with a tiny limit.
 * Counters live in memory, which is fine for one server process; use a shared
 * store (for example Redis) when running several instances.
 */
const createLimiter = ({ windowMs, max, skipSuccessfulRequests = false, skip }) =>
  rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7', // RateLimit-* headers; Retry-After is added when blocked
    legacyHeaders: false,
    skipSuccessfulRequests,
    skip,
    handler,
  });

const { windowMs, max, authMax } = config.rateLimit;

// All API traffic. The health endpoint is excluded so uptime checks never use up the budget.
const generalLimiter = createLimiter({
  windowMs,
  max,
  skip: (req) => req.path === '/health',
});

// Only FAILED logins count (wrong password, validation error); successful ones do not,
// so a real user is never locked out by their own correct logins.
const loginLimiter = createLimiter({ windowMs, max: authMax, skipSuccessfulRequests: true });

// Every signup attempt counts, to slow down mass account creation.
const signupLimiter = createLimiter({ windowMs, max: authMax });

module.exports = { createLimiter, generalLimiter, loginLimiter, signupLimiter };
