// Safe defaults so tests never need a real .env file or the development database.
const defaults = {
  PORT: '5001',
  NODE_ENV: 'test',
  DB_HOST: 'localhost',
  DB_PORT: '5432',
  DB_USER: 'test_user',
  DB_PASSWORD: 'test_password',
  DB_NAME: 'notes_app_test',
  JWT_ACCESS_SECRET: 'test_access_secret',
  JWT_REFRESH_SECRET: 'test_refresh_secret',
  CLIENT_URL: 'http://localhost:5173',
  // High limits so ordinary tests never hit 429; rate limiting has its own tests.
  RATE_LIMIT_MAX: '100000',
  AUTH_RATE_LIMIT_MAX: '100000',
};

Object.entries(defaults).forEach(([key, value]) => {
  if (!process.env[key]) process.env[key] = value;
});
