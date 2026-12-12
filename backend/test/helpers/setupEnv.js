// Loaded first by mocha (see .mocharc.json).
// 1) Read backend/.env so database tests use your real local credentials.
// 2) Fill in safe defaults for anything still missing, so unit tests also run without a .env.
require('dotenv').config();

const defaults = {
  PORT: '5001',
  NODE_ENV: 'test',
  DB_HOST: 'localhost',
  DB_PORT: '5432',
  DB_USER: 'notes_user',
  DB_PASSWORD: 'change_me',
  DB_NAME: 'notes_app',
  DB_NAME_TEST: 'notes_app_test',
  JWT_ACCESS_SECRET: 'test_access_secret',
  JWT_REFRESH_SECRET: 'test_refresh_secret',
  CLIENT_URL: 'http://localhost:5173',
};

Object.entries(defaults).forEach(([key, value]) => {
  if (!process.env[key]) process.env[key] = value;
});

// These always win over .env, so a developer's settings can never change test behaviour:
// - tests must run in the test environment, never touch the development database
// - high rate limits, so ordinary tests never hit 429 (rate limiting has its own tests)
Object.assign(process.env, {
  NODE_ENV: 'test',
  RATE_LIMIT_MAX: '100000',
  AUTH_RATE_LIMIT_MAX: '100000',
});
