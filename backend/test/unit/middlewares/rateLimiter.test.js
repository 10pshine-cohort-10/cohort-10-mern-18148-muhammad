const express = require('express');
const request = require('supertest');
const { expect } = require('chai');
const { createLimiter } = require('../../../src/middlewares/rateLimiter');
const errorHandler = require('../../../src/middlewares/errorHandler');

// A tiny app with a tiny limit, so the tests do not need dozens of requests.
const buildApp = (limiterOptions) => {
  const app = express();
  app.use(express.json());
  app.post('/login', createLimiter({ windowMs: 60000, ...limiterOptions }), (req, res) => {
    if (req.body.password === 'right') return res.status(200).json({ ok: true });
    return res.status(401).json({ ok: false });
  });
  app.use(errorHandler);
  return app;
};

describe('rateLimiter', () => {
  it('returns 429 once the limit is exceeded, in the standard error format', async () => {
    const app = buildApp({ max: 2 });

    await request(app).post('/login').send({ password: 'x' });
    await request(app).post('/login').send({ password: 'x' });
    const res = await request(app).post('/login').send({ password: 'x' });

    expect(res.status).to.equal(429);
    expect(res.body.success).to.equal(false);
    expect(res.body.error.code).to.equal('TOO_MANY_REQUESTS');
  });

  it('tells the client when to retry', async () => {
    const app = buildApp({ max: 1 });

    await request(app).post('/login').send({});
    const res = await request(app).post('/login').send({});

    expect(res.status).to.equal(429);
    expect(Number(res.headers['retry-after'])).to.be.greaterThan(0);
    expect(res.headers).to.have.property('ratelimit');
  });

  it('allows requests up to the limit', async () => {
    const app = buildApp({ max: 3 });

    for (let i = 0; i < 3; i += 1) {
      const res = await request(app).post('/login').send({ password: 'x' });
      expect(res.status).to.equal(401);
    }
  });

  it('with skipSuccessfulRequests, only failed attempts count', async () => {
    const app = buildApp({ max: 2, skipSuccessfulRequests: true });

    for (let i = 0; i < 5; i += 1) {
      const ok = await request(app).post('/login').send({ password: 'right' });
      expect(ok.status).to.equal(200);
    }

    await request(app).post('/login').send({ password: 'wrong' });
    await request(app).post('/login').send({ password: 'wrong' });
    const blocked = await request(app).post('/login').send({ password: 'wrong' });

    expect(blocked.status).to.equal(429);
  });

  it('counts each client IP separately', async () => {
    const app = buildApp({ max: 1 });
    app.set('trust proxy', 1);

    await request(app).post('/login').set('X-Forwarded-For', '1.1.1.1').send({});
    const sameIp = await request(app).post('/login').set('X-Forwarded-For', '1.1.1.1').send({});
    const otherIp = await request(app).post('/login').set('X-Forwarded-For', '2.2.2.2').send({});

    expect(sameIp.status).to.equal(429);
    expect(otherIp.status).to.equal(401);
  });
});
