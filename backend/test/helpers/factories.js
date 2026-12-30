const request = require('supertest');
const app = require('../../src/app');

let counter = 0;

/** Signs up a new user through the real API and returns everything a test needs. */
const signupUser = async (overrides = {}) => {
  counter += 1;
  const credentials = {
    name: 'Test User',
    email: `user${counter}-${Date.now()}@example.com`,
    password: 'Passw0rdX',
    ...overrides,
  };

  const res = await request(app).post('/api/auth/signup').send(credentials);
  if (res.status !== 201) throw new Error(`signup failed in test helper: ${res.status}`);

  return {
    credentials,
    user: res.body.data.user,
    accessToken: res.body.data.accessToken,
    refreshCookie: res.headers['set-cookie'].find((c) => c.startsWith('refreshToken=')),
  };
};

const bearer = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { signupUser, bearer };
