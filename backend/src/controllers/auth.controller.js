const config = require('../config');
const authService = require('../services/auth.service');
const { audit, AUDIT_ACTIONS } = require('../utils/auditLogger');
const { UnauthorizedError } = require('../utils/errors');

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
 * @typedef {Object} RefreshCookies
 * @property {string} [refreshToken]
 */

/**
 * @typedef {Object} AuthenticatedUser
 * @property {number} id
 */

/**
 * @typedef {import('express').Request<
 *   import('express-serve-static-core').ParamsDictionary,
 *   any,
 *   SignupInput
 * > & { cookies: RefreshCookies }} SignupRequest
 */

/**
 * @typedef {import('express').Request<
 *   import('express-serve-static-core').ParamsDictionary,
 *   any,
 *   LoginInput
 * > & { cookies: RefreshCookies }} LoginRequest
 */

/**
 * @typedef {import('express').Request<
 *   import('express-serve-static-core').ParamsDictionary,
 *   any,
 *   Record<string, never>
 * > & { cookies: RefreshCookies }} RefreshRequest
 */

/**
 * @typedef {import('express').Request<
 *   import('express-serve-static-core').ParamsDictionary,
 *   any,
 *   Record<string, never>
 * > & { cookies: RefreshCookies; user: AuthenticatedUser }} AuthenticatedRequest
 */

/**
 * @typedef {import('express').Response} AuthResponse
 */

/**
 * @typedef {Awaited<ReturnType<typeof authService.signup>>} SignupResult
 */

/**
 * @typedef {Awaited<ReturnType<typeof authService.login>>} LoginResult
 */

/**
 * @typedef {Awaited<ReturnType<typeof authService.refresh>>} RefreshResult
 */

/**
 * @typedef {Awaited<ReturnType<typeof authService.getProfile>>} ProfileResult
 */

const REFRESH_COOKIE = 'refreshToken';

// The cookie is only sent to /api/auth/*, and JavaScript on the page can never read it.
const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: config.nodeEnv === 'production',
  path: '/api/auth',
};

/**
 * Sets the refresh token as an HTTP-only cookie.
 *
 * @param {AuthResponse} res
 * @param {string} token
 * @param {Date} expiresAt
 * @returns {AuthResponse}
 */
const setRefreshCookie = (res, token, expiresAt) =>
  res.cookie(REFRESH_COOKIE, token, { ...cookieOptions, expires: expiresAt });

/**
 * Registers a user and returns an access token.
 *
 * @param {SignupRequest} req
 * @param {AuthResponse} res
 * @returns {Promise<void>}
 */
const signup = async (req, res) => {
  /** @type {SignupResult} */
  const { user, accessToken, refreshToken, refreshTokenExpiresAt } = await authService.signup(
    req.body
  );

  setRefreshCookie(res, refreshToken, refreshTokenExpiresAt);
  audit(req, AUDIT_ACTIONS.USER_SIGNUP, { userId: user.id });

  res.status(201).json({ success: true, data: { user, accessToken } });
};

/**
 * Authenticates a user and returns an access token.
 *
 * @param {LoginRequest} req
 * @param {AuthResponse} res
 * @returns {Promise<void>}
 */
const login = async (req, res) => {
  /** @type {LoginResult} */
  let result;

  try {
    result = await authService.login(req.body);
  } catch (err) {
    // Email only, never the password.
    if (err instanceof UnauthorizedError) {
      audit(req, AUDIT_ACTIONS.USER_LOGIN_FAILED, { email: req.body.email });
    }

    throw err;
  }

  const { user, accessToken, refreshToken, refreshTokenExpiresAt } = result;

  setRefreshCookie(res, refreshToken, refreshTokenExpiresAt);
  audit(req, AUDIT_ACTIONS.USER_LOGIN, { userId: user.id });

  res.status(200).json({ success: true, data: { user, accessToken } });
};

/**
 * Generates a new access token using the refresh cookie.
 *
 * @param {RefreshRequest} req
 * @param {AuthResponse} res
 * @returns {Promise<void>}
 */
const refresh = async (req, res) => {
  /** @type {RefreshResult} */
  const { accessToken } = await authService.refresh(req.cookies[REFRESH_COOKIE]);

  res.status(200).json({ success: true, data: { accessToken } });
};

/**
 * Logs out the authenticated user and clears the refresh cookie.
 *
 * @param {AuthenticatedRequest} req
 * @param {AuthResponse} res
 * @returns {Promise<void>}
 */
const logout = async (req, res) => {
  await authService.logout({
    userId: req.user.id,
    refreshToken: req.cookies[REFRESH_COOKIE],
  });

  res.clearCookie(REFRESH_COOKIE, cookieOptions);
  audit(req, AUDIT_ACTIONS.USER_LOGOUT);

  res.status(200).json({ success: true, data: { message: 'Logged out' } });
};

/**
 * Returns the authenticated user's profile.
 *
 * @param {AuthenticatedRequest} req
 * @param {AuthResponse} res
 * @returns {Promise<void>}
 */
const me = async (req, res) => {
  /** @type {ProfileResult} */
  const user = await authService.getProfile(req.user.id);

  res.status(200).json({ success: true, data: { user } });
};

module.exports = { signup, login, refresh, logout, me };
