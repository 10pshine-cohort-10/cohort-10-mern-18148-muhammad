const sinon = require('sinon');
const { expect } = require('chai');
const validate = require('../../../src/middlewares/validate');
const { signupSchema } = require('../../../src/validators/auth.validator');
const { ValidationError } = require('../../../src/utils/errors');

const run = (body) => {
  const req = { body };
  const next = sinon.spy();
  validate(signupSchema)(req, {}, next);
  return { req, next };
};

const valid = { name: '  Ali Khan ', email: ' ALI@Example.com ', password: 'Passw0rdX' };

describe('validate middleware (signup schema)', () => {
  it('trims and lowercases valid input and calls next()', () => {
    const { req, next } = run({ ...valid });

    expect(next.calledOnceWithExactly()).to.equal(true);
    expect(req.body.name).to.equal('Ali Khan');
    expect(req.body.email).to.equal('ali@example.com');
  });

  it('removes unknown fields', () => {
    const { req } = run({ ...valid, isAdmin: true });

    expect(req.body).to.not.have.property('isAdmin');
  });

  it('returns ValidationError with a message per invalid field', () => {
    const { next } = run({ name: 'A', email: 'nope', password: 'short' });

    const error = next.firstCall.args[0];
    expect(error).to.be.instanceOf(ValidationError);
    const fields = error.details.map((d) => d.field);
    expect(fields).to.include.members(['name', 'email', 'password']);
  });

  it('rejects a password without a number or without a letter', () => {
    expect(run({ ...valid, password: 'onlyletters' }).next.firstCall.args[0]).to.be.instanceOf(
      ValidationError
    );
    expect(run({ ...valid, password: '12345678' }).next.firstCall.args[0]).to.be.instanceOf(
      ValidationError
    );
  });

  it('rejects a password longer than 72 characters (bcrypt limit)', () => {
    const { next } = run({ ...valid, password: `a1${'x'.repeat(80)}` });

    expect(next.firstCall.args[0]).to.be.instanceOf(ValidationError);
  });
});
