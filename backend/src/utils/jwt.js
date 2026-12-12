const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');

// Pin the algorithm so a token can never pick a weaker one (e.g. "none").
const ALGORITHM = 'HS256';

const signAccessToken = (user) =>
  jwt.sign({ sub: String(user.id), email: user.email }, config.jwt.accessSecret, {
    algorithm: ALGORITHM,
    expiresIn: config.jwt.accessExpires,
  });

const verifyAccessToken = (token) =>
  jwt.verify(token, config.jwt.accessSecret, { algorithms: [ALGORITHM] });

// jti makes every refresh token unique, even for the same user in the same second.
const signRefreshToken = (userId) =>
  jwt.sign({ sub: String(userId), jti: crypto.randomUUID() }, config.jwt.refreshSecret, {
    algorithm: ALGORITHM,
    expiresIn: config.jwt.refreshExpires,
  });

const verifyRefreshToken = (token) =>
  jwt.verify(token, config.jwt.refreshSecret, { algorithms: [ALGORITHM] });

/** Expiry of a token we just signed, as a Date (stored in refresh_tokens.expires_at). */
const getExpiryDate = (token) => new Date(jwt.decode(token).exp * 1000);

/** Only this hash is stored in the database, never the refresh token itself. */
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = {
  signAccessToken,
  verifyAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getExpiryDate,
  hashToken,
};
