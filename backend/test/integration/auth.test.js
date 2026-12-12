const bcrypt = require('bcrypt');
const request = require('supertest');
const sinon = require('sinon');
const { expect } = require('chai');
const app = require('../../src/app');
const userRepository = require('../../src/repositories/user.repository');
const refreshTokenRepository = require('../../src/repositories/refreshToken.repository');
const { signAccessToken } = require('../../src/utils/jwt');

/**
 * @typedef {Object} UserFixture
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {string} [password_hash]
 * @property {Date} [created_at]
 */

/**
 * @typedef {Object} AuthResponseBody
 * @property {boolean} success
 * @property {{
 *   accessToken?: string,
 *   user?: UserFixture,
 *   message?: string
 * } | undefined} [data]
 * @property {{
 *   code?: string,
 *   message?: string,
 *   details?: Array<{field: string}>
 * } | undefined} [error]
 */

/**
 * @typedef {import('supertest').Response & {
 *   body: AuthResponseBody
 * }} HttpResponse
 */

/**
 * @typedef {import('mocha').Func} SyncTestCallback
 */

/**
 * @typedef {import('mocha').AsyncFunc} AsyncTestCallback
 */

// Repositories are stubbed, so these tests exercise routes, validation, controllers,
// the service and the error handler without needing a database.
describe(
  'auth API',
  /** @type {SyncTestCallback} */ () => {
    /** @type {UserFixture} */
    const user = {
      id: 1,
      name: 'Ali Khan',
      email: 'ali@example.com',
    };

    /** @type {string} */
    let passwordHash;

    before(
      /** @type {AsyncTestCallback} */ (
        async () => {
          passwordHash = await bcrypt.hash('Passw0rdX', 4);
        }
      )
    );

    beforeEach(
      /** @type {SyncTestCallback} */ (
        () => {
          sinon.stub(refreshTokenRepository, 'create').resolves();
        }
      )
    );

    afterEach(/** @type {SyncTestCallback} */ (() => sinon.restore()));

    describe(
      'POST /api/auth/signup',
      /** @type {SyncTestCallback} */ () => {
        it(
          'returns 400 with field details for invalid input',
          /** @type {AsyncTestCallback} */ (
            async () => {
              /** @type {HttpResponse} */
              const res = await request(app)
                .post('/api/auth/signup')
                .send({ name: 'A', email: 'bad', password: 'short' });

              expect(res.status).to.equal(400);
              expect(res.body.success).to.equal(false);
              expect(res.body.error.code).to.equal('VALIDATION_ERROR');
              expect(res.body.error.details.map((d) => d.field)).to.include.members([
                'name',
                'email',
                'password',
              ]);
            }
          )
        );

        it(
          'returns 201, the user, an access token and an httpOnly refresh cookie',
          /** @type {AsyncTestCallback} */ (
            async () => {
              sinon.stub(userRepository, 'findByEmail').resolves(undefined);
              sinon.stub(userRepository, 'create').resolves({
                ...user,
                created_at: new Date(),
              });

              /** @type {HttpResponse} */
              const res = await request(app).post('/api/auth/signup').send({
                name: 'Ali Khan',
                email: 'Ali@Example.com',
                password: 'Passw0rdX',
              });

              expect(res.status).to.equal(201);
              expect(res.body.data.accessToken).to.be.a('string');
              expect(res.body.data.user.email).to.equal('ali@example.com');
              expect(JSON.stringify(res.body)).to.not.include('password');

              const cookie = res.headers['set-cookie'].join(';');
              expect(cookie).to.include('refreshToken=');
              expect(cookie).to.include('HttpOnly');
              expect(cookie).to.include('SameSite=Strict');
              expect(cookie).to.include('Path=/api/auth');
            }
          )
        );

        it(
          'returns 409 when the email already exists',
          /** @type {AsyncTestCallback} */ (
            async () => {
              sinon.stub(userRepository, 'findByEmail').resolves(user);

              /** @type {HttpResponse} */
              const res = await request(app).post('/api/auth/signup').send({
                name: 'Ali Khan',
                email: 'ali@example.com',
                password: 'Passw0rdX',
              });

              expect(res.status).to.equal(409);
              expect(res.body.error.code).to.equal('CONFLICT');
            }
          )
        );
      }
    );

    describe(
      'POST /api/auth/login',
      /** @type {SyncTestCallback} */ () => {
        it(
          'returns 401 with the same message for a wrong password and an unknown email',
          /** @type {AsyncTestCallback} */ (
            async () => {
              const findByEmail = sinon.stub(userRepository, 'findByEmail');

              findByEmail.onFirstCall().resolves({
                ...user,
                password_hash: passwordHash,
              });

              findByEmail.onSecondCall().resolves(undefined);

              /** @type {HttpResponse} */
              const wrongPassword = await request(app).post('/api/auth/login').send({
                email: 'ali@example.com',
                password: 'WrongPass1',
              });

              /** @type {HttpResponse} */
              const unknownEmail = await request(app).post('/api/auth/login').send({
                email: 'nobody@example.com',
                password: 'WrongPass1',
              });

              expect(wrongPassword.status).to.equal(401);
              expect(unknownEmail.status).to.equal(401);
              expect(wrongPassword.body.error.message).to.equal('Invalid email or password');
              expect(unknownEmail.body.error.message).to.equal(wrongPassword.body.error.message);
            }
          )
        );

        it(
          'returns 200 and sets the refresh cookie for correct credentials',
          /** @type {AsyncTestCallback} */ (
            async () => {
              sinon.stub(userRepository, 'findByEmail').resolves({
                ...user,
                password_hash: passwordHash,
              });

              /** @type {HttpResponse} */
              const res = await request(app).post('/api/auth/login').send({
                email: 'ali@example.com',
                password: 'Passw0rdX',
              });

              expect(res.status).to.equal(200);
              expect(res.body.data.accessToken).to.be.a('string');
              expect(res.headers['set-cookie'].join(';')).to.include('refreshToken=');
            }
          )
        );
      }
    );

    describe(
      'GET /api/auth/me',
      /** @type {SyncTestCallback} */ () => {
        it(
          'returns 401 without a token',
          /** @type {AsyncTestCallback} */ (
            async () => {
              /** @type {HttpResponse} */
              const res = await request(app).get('/api/auth/me');

              expect(res.status).to.equal(401);
              expect(res.body.error.code).to.equal('UNAUTHORIZED');
            }
          )
        );

        it(
          'returns the profile with a valid token and never exposes password_hash',
          /** @type {AsyncTestCallback} */ (
            async () => {
              sinon.stub(userRepository, 'findById').resolves({
                ...user,
                created_at: new Date(),
              });

              const token = signAccessToken(user);

              /** @type {HttpResponse} */
              const res = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${token}`);

              expect(res.status).to.equal(200);
              expect(res.body.data.user.email).to.equal('ali@example.com');
              expect(JSON.stringify(res.body)).to.not.include('password');
            }
          )
        );
      }
    );

    describe(
      'POST /api/auth/logout',
      /** @type {SyncTestCallback} */ () => {
        it(
          'requires authentication',
          /** @type {AsyncTestCallback} */ (
            async () => {
              /** @type {HttpResponse} */
              const res = await request(app).post('/api/auth/logout');

              expect(res.status).to.equal(401);
            }
          )
        );

        it(
          'revokes the refresh token and clears the cookie',
          /** @type {AsyncTestCallback} */ (
            async () => {
              const revoke = sinon.stub(refreshTokenRepository, 'revoke').resolves(1);
              const token = signAccessToken(user);

              /** @type {HttpResponse} */
              const res = await request(app)
                .post('/api/auth/logout')
                .set('Authorization', `Bearer ${token}`)
                .set('Cookie', 'refreshToken=some-refresh-token');

              expect(res.status).to.equal(200);
              expect(revoke.calledOnce).to.equal(true);
              expect(res.headers['set-cookie'].join(';')).to.match(/refreshToken=;/);
            }
          )
        );
      }
    );

    describe(
      'POST /api/auth/refresh',
      /** @type {SyncTestCallback} */ () => {
        it(
          'returns 401 without a refresh cookie',
          /** @type {AsyncTestCallback} */ (
            async () => {
              /** @type {HttpResponse} */
              const res = await request(app).post('/api/auth/refresh');

              expect(res.status).to.equal(401);
            }
          )
        );
      }
    );
  }
);
