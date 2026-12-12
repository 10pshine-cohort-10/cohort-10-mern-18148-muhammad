const logger = require('./logger');

const AUDIT_ACTIONS = Object.freeze({
  USER_SIGNUP: 'USER_SIGNUP',
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGIN_FAILED: 'USER_LOGIN_FAILED',
  USER_LOGOUT: 'USER_LOGOUT',
  NOTE_CREATED: 'NOTE_CREATED',
  NOTE_UPDATED: 'NOTE_UPDATED',
  NOTE_DELETED: 'NOTE_DELETED',
  PROFILE_UPDATED: 'PROFILE_UPDATED',
  NOTES_EXPORTED: 'NOTES_EXPORTED',
  NOTES_IMPORTED: 'NOTES_IMPORTED',
});

/**
 * Records a user activity (who did what) as a structured log line.
 * Never pass passwords or tokens in `meta`.
 */
const audit = (req, action, meta = {}) => {
  const log = (req && req.log) || logger;

  log.info(
    {
      ...meta,
      audit: true,
      action,
      userId: req && req.user ? req.user.id : meta.userId,
      requestId: req ? req.id : undefined,
    },
    `AUDIT ${action}`
  );
};

module.exports = { audit, AUDIT_ACTIONS };
