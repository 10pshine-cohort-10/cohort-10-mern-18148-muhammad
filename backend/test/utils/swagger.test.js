const { expect } = require('chai');
const spec = require('../../../src/docs/swagger');

// Every endpoint of the API must be documented. Add a line here when you add a route.
const ENDPOINTS = [
  ['get', '/health'],
  ['post', '/auth/signup'],
  ['post', '/auth/login'],
  ['post', '/auth/refresh'],
  ['post', '/auth/logout'],
  ['get', '/auth/me'],
  ['get', '/notes'],
  ['post', '/notes'],
  ['get', '/notes/{id}'],
  ['put', '/notes/{id}'],
  ['delete', '/notes/{id}'],
  ['patch', '/notes/{id}/pin'],
  ['get', '/users/me/stats'],
  ['put', '/users/me'],
];

describe('swagger spec', () => {
  it('is an OpenAPI 3 document', () => {
    expect(spec.openapi).to.match(/^3\./);
    expect(spec.info.title).to.be.a('string');
  });

  ENDPOINTS.forEach(([method, path]) => {
    it(`documents ${method.toUpperCase()} ${path}`, () => {
      const operation = spec.paths[path] && spec.paths[path][method];

      expect(operation, `${method} ${path} missing`).to.be.an('object');
      expect(operation.summary).to.be.a('string');
      expect(operation.tags).to.have.length.greaterThan(0);
      expect(operation.responses).to.be.an('object');
    });
  });

  it('marks every protected endpoint with bearer auth', () => {
    const protectedEndpoints = ENDPOINTS.filter(
      ([, path]) =>
        path.startsWith('/notes') ||
        path === '/auth/me' ||
        path === '/auth/logout' ||
        path.startsWith('/users')
    );

    protectedEndpoints.forEach(([method, path]) => {
      expect(spec.paths[path][method].security, `${method} ${path}`).to.deep.equal([
        { bearerAuth: [] },
      ]);
    });
  });

  it('documents the 429 rate limit response on login and signup', () => {
    expect(spec.paths['/auth/login'].post.responses).to.have.property('429');
    expect(spec.paths['/auth/signup'].post.responses).to.have.property('429');
  });

  it('has no unused-looking gaps: every $ref points to an existing schema', () => {
    const text = JSON.stringify(spec);
    const refs = [...text.matchAll(/#\/components\/schemas\/(\w+)/g)].map((m) => m[1]);

    refs.forEach((name) => expect(spec.components.schemas, name).to.have.property(name));
  });
});
