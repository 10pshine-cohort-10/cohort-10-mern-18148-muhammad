require('dotenv').config();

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

// Optional numeric variable: use the fallback when it is not set, fail fast when it is invalid.
const intFromEnv = (name, fallback) => {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`Environment variable ${name} must be a non-negative integer`);
  }
  return value;
};

const toPositiveInt = (name) => {
  const value = Number(process.env[name]);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`Environment variable ${name} must be a positive integer`);
  }
  return value;
};

const validateEnv = () => {
  const missing = REQUIRED_VARS.filter((name) => !process.env[name] || !process.env[name].trim());
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}.\n` +
        'Copy .env.example to .env and fill in the values.'
    );
  }
  if (!ALLOWED_ENVS.includes(process.env.NODE_ENV)) {
    throw new Error(`NODE_ENV must be one of: ${ALLOWED_ENVS.join(', ')}`);
  }
};

validateEnv();

const config = Object.freeze({
  port: toPositiveInt('PORT'),
  nodeEnv: process.env.NODE_ENV,
  logLevel: process.env.LOG_LEVEL || 'info',
  logToFile: process.env.LOG_TO_FILE !== 'false',
  logDir: process.env.LOG_DIR || 'logs',
  clientUrl: process.env.CLIENT_URL,
  // Number of reverse proxies in front of the app (0 = none). Needed for correct client IPs.
  trustProxy: intFromEnv('TRUST_PROXY', 0),
  rateLimit: Object.freeze({
    windowMs: intFromEnv('RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000),
    max: intFromEnv('RATE_LIMIT_MAX', 100),
    authMax: intFromEnv('AUTH_RATE_LIMIT_MAX', 5),
  }),
  db: Object.freeze({
    host: process.env.DB_HOST,
    port: toPositiveInt('DB_PORT'),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    name: process.env.DB_NAME,
    nameTest: process.env.DB_NAME_TEST || `${process.env.DB_NAME}_test`,
  }),
  jwt: Object.freeze({
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  }),
});

module.exports = config;
