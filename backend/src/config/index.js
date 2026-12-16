
require('dotenv').config();

/**
 * @typedef {'development' | 'test' | 'production'} NodeEnv
 */

/**
 * @typedef {Object} RateLimitConfig
 * @property {number} windowMs
 * @property {number} max
 * @property {number} authMax
 */

/**
 * @typedef {Object} DatabaseConfig
 * @property {string} host
 * @property {number} port
 * @property {string} user
 * @property {string} password
 * @property {string} name
 * @property {string} nameTest
 */

/**
 * @typedef {Object} JwtConfig
 * @property {string} accessSecret
 * @property {string} refreshSecret
 * @property {string} accessExpires
 * @property {string} refreshExpires
 */

/**
 * @typedef {Object} AppConfig
 * @property {number} port
 * @property {NodeEnv} nodeEnv
 * @property {string} logLevel
 * @property {boolean} logToFile
 * @property {string} logDir
 * @property {string} clientUrl
 * @property {number} trustProxy
 * @property {Readonly<RateLimitConfig>} rateLimit
 * @property {Readonly<DatabaseConfig>} db
 * @property {Readonly<JwtConfig>} jwt
 */

const REQUIRED_VARS = [
  'PORT',
  'NODE_ENV',
  'DB_HOST',
  'DB_PORT',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'CLIENT_URL',
];

const ALLOWED_ENVS = ['development', 'test', 'production'];

/**
 * Parse an optional non-negative integer environment variable.
 *
 * @param {string} name
 * @param {number} fallback
 * @returns {number}
 */
const intFromEnv = (name, fallback) => {
  const raw = process.env[name];

  if (raw === undefined || raw.trim() === '') {
    return fallback;
  }

  const value = Number(raw);

  if (!Number.isInteger(value) || value < 0) {
    throw new Error(
      `Environment variable ${name} must be a non-negative integer`
    );
  }

  return value;
};

/**
 * Parse a required positive integer environment variable.
 *
 * @param {string} name
 * @returns {number}
 */
const toPositiveInt = (name) => {
  const value = Number(process.env[name]);

  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(
      `Environment variable ${name} must be a positive integer`
    );
  }

  return value;
};

/**
 * Validate required environment variables.
 *
 * @returns {void}
 */
const validateEnv = () => {
  const missing = REQUIRED_VARS.filter(
    (name) => !process.env[name] || !process.env[name].trim()
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}.\n` +
        'Copy .env.example to .env and fill in the values.'
    );
  }

  if (!ALLOWED_ENVS.includes(process.env.NODE_ENV)) {
    throw new Error(
      `NODE_ENV must be one of: ${ALLOWED_ENVS.join(', ')}`
    );
  }
};

validateEnv();

/** @type {Readonly<AppConfig>} */
const config = Object.freeze({
  port: toPositiveInt('PORT'),
  nodeEnv: /** @type {NodeEnv} */ (process.env.NODE_ENV),
  logLevel: process.env.LOG_LEVEL || 'info',
  logToFile: process.env.LOG_TO_FILE !== 'false',
  logDir: process.env.LOG_DIR || 'logs',
  clientUrl: /** @type {string} */ (process.env.CLIENT_URL),

  // Number of reverse proxies in front of the app.
  trustProxy: intFromEnv('TRUST_PROXY', 0),

  rateLimit: Object.freeze({
    windowMs: intFromEnv('RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000),
    max: intFromEnv('RATE_LIMIT_MAX', 100),
    authMax: intFromEnv('AUTH_RATE_LIMIT_MAX', 5),
  }),

  db: Object.freeze({
    host: /** @type {string} */ (process.env.DB_HOST),
    port: toPositiveInt('DB_PORT'),
    user: /** @type {string} */ (process.env.DB_USER),
    password: /** @type {string} */ (process.env.DB_PASSWORD),
    name: /** @type {string} */ (process.env.DB_NAME),
    nameTest:
      process.env.DB_NAME_TEST ||
      `${process.env.DB_NAME}_test`,
  }),

  jwt: Object.freeze({
    accessSecret: /** @type {string} */ (process.env.JWT_ACCESS_SECRET),
    refreshSecret: /** @type {string} */ (process.env.JWT_REFRESH_SECRET),
    accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  }),
});

module.exports = config;
