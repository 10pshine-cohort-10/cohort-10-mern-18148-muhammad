const request = require('supertest');
const { expect } = require('chai');
const app = require('../../src/app');
const { db, migrateLatest, truncateAll } = require('../helpers/db');
const { signupUser, bearer } = require('../helpers/factories');

const cookieValue = (setCookie) => setCookie.split(';')[0]; // "refreshToken=abc"

describe('auth flow (test database)', () => {
  before(migrateLatest);
  beforeEach(truncateAll);

  it('signup → me → refresh → logout → refresh is rejected', async () => {
    const agent = request.agent(app); // keeps cookies between calls, like a browser

    const signup = await agent
      .post('/api/auth/signup')
      .send({ name: 'Ali Khan', email: 'ali@example.com', password: 'Passw0rdX' });
    expect(signup.status).to.equal(201);
    const { accessToken } = signup.body.data;

    const me = await agent.get('/api/auth/me').set(bearer(accessToken));
    expect(me.status).to.equal(200);
    expect(me.body.data.user.email).to.equal('ali@example.com');

    const refreshed = await agent.post('/api/auth/refresh');
    expect(refreshed.status).to.equal(200);
    expect(refreshed.body.data.accessToken).to.be.a('string');

    const logout = await agent.post('/api/auth/logout').set(bearer(accessToken));
    expect(logout.status).to.equal(200);

    const afterLogout = await agent.post('/api/auth/refresh');
    expect(afterLogout.status).to.equal(401);
  });

  it('login works with different email letter case and returns a usable token', async () => {
    const { credentials } = await signupUser({ email: 'mixed@example.com' });

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'MIXED@Example.com', password: credentials.password });

    expect(login.status).to.equal(200);
    const me = await request(app).get('/api/auth/me').set(bearer(login.body.data.accessToken));
    expect(me.body.data.user.email).to.equal('mixed@example.com');
  });

  it('stores a bcrypt hash of the password and a hash of the refresh token', async () => {
    const { credentials, refreshCookie } = await signupUser();

    const [user] = await db('users').where({ email: credentials.email });
    expect(user.password_hash).to.match(/^\$2[aby]\$/);
    expect(user.password_hash).to.not.include(credentials.password);

    const rawToken = cookieValue(refreshCookie).replace('refreshToken=', '');
    const [stored] = await db('refresh_tokens');
    expect(stored.token_hash).to.not.equal(rawToken);
    expect(stored.token_hash).to.match(/^[0-9a-f]{64}$/);
  });

  it('rejects a second signup with the same email, whatever its case (409)', async () => {
    const { credentials } = await signupUser({ email: 'dup@example.com' });

    const res = await request(app)
      .post('/api/auth/signup')
      .send({ ...credentials, email: 'DUP@example.com' });

    expect(res.status).to.equal(409);
    expect(res.body.error.code).to.equal('CONFLICT');
  });

  it('handles two simultaneous signups for the same email: one 201, one 409', async () => {
    const body = { name: 'Race', email: 'race@example.com', password: 'Passw0rdX' };

    const results = await Promise.all([
      request(app).post('/api/auth/signup').send(body),
      request(app).post('/api/auth/signup').send(body),
    ]);

    expect(results.map((r) => r.status).sort()).to.deep.equal([201, 409]);
  });

  it('gives the same 401 message for a wrong password and an unknown email', async () => {
    const { credentials } = await signupUser();

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: 'WrongPass1' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'WrongPass1' });

    expect(wrongPassword.status).to.equal(401);
    expect(unknownEmail.status).to.equal(401);
    expect(wrongPassword.body.error.message).to.equal(unknownEmail.body.error.message);
  });

  it('refuses a revoked refresh token even though its signature is still valid', async () => {
    const { accessToken, refreshCookie } = await signupUser();
    await request(app)
      .post('/api/auth/logout')
      .set(bearer(accessToken))
      .set('Cookie', refreshCookie);

    const res = await request(app).post('/api/auth/refresh').set('Cookie', refreshCookie);

    expect(res.status).to.equal(401);
  });

  it('refuses an access token for a user that has been deleted', async () => {
    const { user, accessToken } = await signupUser();
    await db('users').where({ id: user.id }).del();

    const res = await request(app).get('/api/auth/me').set(bearer(accessToken));

    expect(res.status).to.equal(401);
  });

  it('requires a valid token for /me and /logout', async () => {
    expect((await request(app).get('/api/auth/me')).status).to.equal(401);
    expect((await request(app).post('/api/auth/logout')).status).to.equal(401);
    const bad = await request(app).get('/api/auth/me').set(bearer('not.a.token'));
    expect(bad.status).to.equal(401);
  });
});
