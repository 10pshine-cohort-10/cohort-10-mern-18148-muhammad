const config = require('../config');
const authService = require('../services/auth.service');
const { audit, AUDIT_ACTIONS } = require('../utils/auditLogger');
const { UnauthorizedError } = require('../utils/errors');

const REFRESH_COOKIE = 'refreshToken';

// The cookie is only sent to /api/auth/*, and JavaScript on the page can never read it.
const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: config.nodeEnv === 'production',
  path: '/api/auth',
};

const setRefreshCookie = (res, token, expiresAt) =>
  res.cookie(REFRESH_COOKIE, token, { ...cookieOptions, expires: expiresAt });

const signup = async (req, res) => {
  const { user, accessToken, refreshToken, refreshTokenExpiresAt } = await authService.signup(
    req.body
  );

  setRefreshCookie(res, refreshToken, refreshTokenExpiresAt);
  audit(req, AUDIT_ACTIONS.USER_SIGNUP, { userId: user.id });

  res.status(201).json({ success: true, data: { user, accessToken } });
};

const login = async (req, res) => {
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

const refresh = async (req, res) => {
  const { accessToken } = await authService.refresh(req.cookies[REFRESH_COOKIE]);
  res.status(200).json({ success: true, data: { accessToken } });
};

const logout = async (req, res) => {
  await authService.logout({ userId: req.user.id, refreshToken: req.cookies[REFRESH_COOKIE] });

  res.clearCookie(REFRESH_COOKIE, cookieOptions);
  audit(req, AUDIT_ACTIONS.USER_LOGOUT);

  res.status(200).json({ success: true, data: { message: 'Logged out' } });
};

const me = async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  res.status(200).json({ success: true, data: { user } });
};

module.exports = { signup, login, refresh, logout, me };
