const request = require('supertest');
const { expect } = require('chai');
const app = require('../../src/app');

const ALLOWED_ORIGIN = 'http://localhost:5173';

describe('API security', () => {
  describe('CORS', () => {
    it('allows the frontend origin and credentials', async () => {
      const res = await request(app).get('/api/health').set('Origin', ALLOWED_ORIGIN);

      expect(res.headers['access-control-allow-origin']).to.equal(ALLOWED_ORIGIN);
      expect(res.headers['access-control-allow-credentials']).to.equal('true');
    });

    it('does not allow any other origin', async () => {
      const res = await request(app).get('/api/health').set('Origin', 'https://evil.example.com');

      expect(res.headers).to.not.have.property('access-control-allow-origin');
    });

    it('answers a preflight from the frontend origin', async () => {
      const res = await request(app)
        .options('/api/notes')
        .set('Origin', ALLOWED_ORIGIN)
        .set('Access-Control-Request-Method', 'DELETE');

      expect(res.status).to.equal(204);
      expect(res.headers['access-control-allow-methods']).to.include('DELETE');
    });

    it('does not answer a preflight from another origin', async () => {
      const res = await request(app)
        .options('/api/notes')
        .set('Origin', 'https://evil.example.com')
        .set('Access-Control-Request-Method', 'DELETE');

      expect(res.headers).to.not.have.property('access-control-allow-origin');
    });
  });

  describe('secure headers (helmet)', () => {
    it('sets protective headers and hides the framework', async () => {
      const res = await request(app).get('/api/health');

      expect(res.headers['x-content-type-options']).to.equal('nosniff');
      expect(res.headers['x-frame-options']).to.equal('SAMEORIGIN');
      expect(res.headers['strict-transport-security']).to.be.a('string');
      expect(res.headers['content-security-policy']).to.be.a('string');
      expect(res.headers).to.not.have.property('x-powered-by');
    });
  });

  describe('request body size', () => {
    it('rejects a JSON body larger than 200 KB with 413', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'a@b.com', password: 'x'.repeat(250 * 1024) });

      expect(res.status).to.equal(413);
      expect(res.body.error.code).to.equal('PAYLOAD_TOO_LARGE');
    });
  });

  describe('API docs', () => {
    it('serves Swagger UI at /api/docs', async () => {
      const res = await request(app).get('/api/docs/');

      expect(res.status).to.equal(200);
      expect(res.text).to.include('swagger-ui');
    });

    it('serves the OpenAPI document as JSON', async () => {
      const res = await request(app).get('/api/docs.json');

      expect(res.status).to.equal(200);
      expect(res.body.openapi).to.equal('3.0.3');
      expect(res.body.paths).to.have.property('/notes');
    });
  });
});
