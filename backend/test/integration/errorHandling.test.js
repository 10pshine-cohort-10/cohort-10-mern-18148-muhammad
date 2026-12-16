const request = require('supertest');
const { expect } = require('chai');
const app = require('../../src/app');

describe('error handling', () => {
  it('returns the standard JSON 404 with a matching requestId', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).to.equal(404);
    expect(res.body.success).to.equal(false);
    expect(res.body.error.code).to.equal('NOT_FOUND');
    expect(res.body.error.requestId).to.equal(res.headers['x-request-id']);
  });
});
