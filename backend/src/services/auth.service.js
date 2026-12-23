const bcrypt = require('bcrypt');
const config = require('../config');
const userRepository = require('../repositories/user.repository');
const refreshTokenRepository = require('../repositories/refreshToken.repository');
const { ConflictError, UnauthorizedError } = require('../utils/errors');
const jwt = require('../utils/jwt');
const toPublicUser = require('../utils/toPublicUser');

/**
 * @typedef {Object} SignupInput
 * @property {string} name
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} LoginInput
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} UserRow
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {string} password_hash
 */

/**
 * @typedef {ReturnType<typeof toPublicUser>} PublicUser
 */

/**
 * @typedef {Object} TokenResult
 * @property {string} accessToken
 * @property {string} refreshToken
 * @property {Date} refreshTokenExpiresAt
 */

/**
 * @typedef {Object} AuthResult
 * @property {PublicUser} user
 * @property {string} accessToken
 * @property {string} refreshToken
 * @property {Date} refreshTokenExpiresAt
 */

/**
 * @typedef {Object} RefreshResult
 * @property {string} accessToken
 */

/**
 * @typedef {Object} LogoutInput
 * @property {number} userId
 * @property {string} [refreshToken]
 */

const PG_UNIQUE_VIOLATION = '23505';

// Low cost in tests keeps the suite fast; 12 is the real-world value.
const BCRYPT_COST = config.nodeEnv === 'test' ? 4 : 12;

// Compared against when the email is unknown, so "no such user" takes as long as
// "wrong password" and response time does not reveal which emails are registered.
let dummyHashPromise;

const getDummyHash = () => {
  dummyHashPromise = dummyHashPromise || bcrypt.hash('not-a-real-password', BCRYPT_COST);

  return dummyHashPromise;
};

/**
 * Generates and stores access and refresh tokens for a user.
 *
 * @param {UserRow} user
 * @returns {Promise<TokenResult>}
 */
const issueTokens = async (user) => {
  const accessToken = jwt.signAccessToken(user);
  const refreshToken = jwt.signRefreshToken(user.id);
  const refreshTokenExpiresAt = jwt.getExpiryDate(refreshToken);

  await refreshTokenRepository.create({
    userId: user.id,
    tokenHash: jwt.hashToken(refreshToken),
    expiresAt: refreshTokenExpiresAt,
  });

  return { accessToken, refreshToken, refreshTokenExpiresAt };
};

/**
 * Registers a new user and issues authentication tokens.
 *
 * @param {SignupInput} input
 * @returns {Promise<AuthResult>}
 */
const signup = async ({ name, email, password }) => {
  const existing = await userRepository.findByEmail(email);

  if (existing) {
    throw new ConflictError('Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  let user;

  try {
    user = await userRepository.create({ name, email, passwordHash });
  } catch (err) {
    // Two signups with the same email at the same moment: the database index wins.
    if (err.code === PG_UNIQUE_VIOLATION) {
      throw new ConflictError('Email is already registered');
    }

    throw err;
  }

  const tokens = await issueTokens(user);

  return { user: toPublicUser(user), ...tokens };
};

/**
 * Authenticates an existing user and issues authentication tokens.
 *
 * @param {LoginInput} input
 * @returns {Promise<AuthResult>}
 */
const login = async ({ email, password }) => {
  const user = await userRepository.findByEmail(email);

  const passwordMatches = await bcrypt.compare(
    password,
    user ? user.password_hash : await getDummyHash()
  );

  // One message for both cases: never reveal whether the email exists.
  if (!user || !passwordMatches) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const tokens = await issueTokens(user);

  return { user: toPublicUser(user), ...tokens };
};

/**
 * Verifies a refresh token and generates a new access token.
 *
 * @param {string} refreshToken
 * @returns {Promise<RefreshResult>}
 */
const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new UnauthorizedError('Refresh token is missing');
  }

  let payload;

  try {
    payload = jwt.verifyRefreshToken(refreshToken);
  } catch (_err) {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const record = await refreshTokenRepository.findByHash(jwt.hashToken(refreshToken));

  const isUsable = record && !record.revoked_at && new Date(record.expires_at) > new Date();

  if (!isUsable) {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const user = await userRepository.findById(Number(payload.sub));

  if (!user) {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  return { accessToken: jwt.signAccessToken(user) };
};

/**
 * Revokes a user's refresh token.
 *
 * @param {LogoutInput} input
 * @returns {Promise<void>}
 */
const logout = async ({ userId, refreshToken }) => {
  if (!refreshToken) return;

  await refreshTokenRepository.revoke({
    userId,
    tokenHash: jwt.hashToken(refreshToken),
  });
};

/**
 * Retrieves a user's public profile.
 *
 * @param {number} userId
 * @returns {Promise<PublicUser>}
 */
const getProfile = async (userId) => {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new UnauthorizedError('Account no longer exists');
  }

  return toPublicUser(user);
};

module.exports = {
  signup,
  login,
  refresh,
  logout,
  getProfile,
};
