const request = require('supertest');
const { expect } = require('chai');
const app = require('../../src/app');

// Placeholder test - the full test setup comes in PR-09.
describe('GET /api/health', () => {
  it('returns 200 with status ok, uptime and timestamp', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).to.equal(200);
    expect(res.body.status).to.equal('ok');
    expect(res.body).to.have.property('uptime');
    expect(res.body).to.have.property('timestamp');
  });
});
