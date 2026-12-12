const jsonwebtoken = require('jsonwebtoken');
const sinon = require('sinon');
const { expect } = require('chai');
const config = require('../../../src/config');
const authenticate = require('../../../src/middlewares/authenticate');
const { signAccessToken } = require('../../../src/utils/jwt');
const { UnauthorizedError } = require('../../../src/utils/errors');

const run = (headers) => {
  const req = { headers };
  const next = sinon.spy();
  authenticate(req, {}, next);
  return { req, next };
};

describe('authenticate middleware', () => {
  it('rejects a request without an Authorization header', () => {
    const { next } = run({});

    expect(next.firstCall.args[0]).to.be.instanceOf(UnauthorizedError);
  });

  it('rejects a header that is not a Bearer token', () => {
    const { next } = run({ authorization: 'Basic abc123' });

    expect(next.firstCall.args[0]).to.be.instanceOf(UnauthorizedError);
  });

  it('rejects an invalid token', () => {
    const { next } = run({ authorization: 'Bearer not.a.token' });

    expect(next.firstCall.args[0]).to.be.instanceOf(UnauthorizedError);
  });

  it('rejects a token signed with the wrong secret', () => {
    const forged = jsonwebtoken.sign({ sub: '1' }, 'some-other-secret');

    const { next } = run({ authorization: `Bearer ${forged}` });

    expect(next.firstCall.args[0]).to.be.instanceOf(UnauthorizedError);
  });

  it('rejects an expired token', () => {
    const expired = jsonwebtoken.sign({ sub: '1', email: 'a@b.com' }, config.jwt.accessSecret, {
      expiresIn: -10,
    });

    const { next } = run({ authorization: `Bearer ${expired}` });

    expect(next.firstCall.args[0]).to.be.instanceOf(UnauthorizedError);
  });

  it('accepts a valid token and sets req.user', () => {
    const token = signAccessToken({ id: 42, email: 'ali@example.com' });

    const { req, next } = run({ authorization: `Bearer ${token}` });

    expect(next.calledOnceWithExactly()).to.equal(true);
    expect(req.user).to.deep.equal({ id: 42, email: 'ali@example.com' });
  });
});
