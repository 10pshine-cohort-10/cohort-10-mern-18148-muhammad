const request = require('supertest');
const { expect } = require('chai');
const app = require('../../src/app');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('requestLogger middleware', () => {
  it('adds an X-Request-Id header to every response', async () => {
    const res = await request(app).get('/api/health');

    expect(res.headers['x-request-id']).to.match(UUID_REGEX);
  });

  it('generates a different id for each request', async () => {
    const first = await request(app).get('/api/health');
    const second = await request(app).get('/api/health');

    expect(first.headers['x-request-id']).to.not.equal(second.headers['x-request-id']);
  });

  it('ignores a client-supplied X-Request-Id', async () => {
    const res = await request(app).get('/api/health').set('X-Request-Id', 'fake-id');

    expect(res.headers['x-request-id']).to.not.equal('fake-id');
  });
});
