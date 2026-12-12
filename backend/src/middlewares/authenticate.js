const { UnauthorizedError } = require('../utils/errors');
const { verifyAccessToken } = require('../utils/jwt');

/** Requires "Authorization: Bearer <accessToken>" and sets req.user = { id, email }. */
const authenticate = (req, _res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new UnauthorizedError('Authentication required'));
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: Number(payload.sub), email: payload.email };
    return next();
  } catch (_err) {
    return next(new UnauthorizedError('Invalid or expired token'));
  }
};

module.exports = authenticate;
