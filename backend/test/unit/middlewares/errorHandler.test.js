const sinon = require('sinon');
const { expect } = require('chai');
const errorHandler = require('../../../src/middlewares/errorHandler');
const { ValidationError, NotFoundError } = require('../../../src/utils/errors');

const run = (err) => {
  const req = { id: 'req-1', log: { error: sinon.spy(), warn: sinon.spy() } };
  const res = { headersSent: false };
  res.status = sinon.stub().returns(res);
  res.json = sinon.spy();
  errorHandler(err, req, res, sinon.spy());
  return { req, status: res.status.firstCall.args[0], body: res.json.firstCall.args[0] };
};

describe('errorHandler', () => {
  const originalEnv = process.env.NODE_ENV;
  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  it('uses the status and code of an AppError and logs a warning', () => {
    const { req, status, body } = run(new NotFoundError('Note not found'));
    expect(status).to.equal(404);
    expect(body.error).to.include({ code: 'NOT_FOUND', requestId: 'req-1' });
    expect(req.log.warn.calledOnce).to.equal(true);
  });

  it('includes validation details', () => {
    const details = [{ field: 'email', message: 'Email is invalid' }];
    const { body } = run(new ValidationError('Invalid input', details));
    expect(body.error.details).to.deep.equal(details);
  });

  it('hides the message and stack of unknown errors in production', () => {
    process.env.NODE_ENV = 'production';
    const { req, status, body } = run(new Error('db password is abc'));
    expect(status).to.equal(500);
    expect(body.error.message).to.equal('Something went wrong');
    expect(body.error).to.not.have.property('stack');
    expect(req.log.error.calledOnce).to.equal(true);
  });

  it('maps ER_DUP_ENTRY to 409 without leaking SQL', () => {
    const err = Object.assign(new Error('Duplicate'), { code: 'ER_DUP_ENTRY', sql: 'INSERT x' });
    const { status, body } = run(err);
    expect(status).to.equal(409);
    expect(JSON.stringify(body)).to.not.include('INSERT x');
  });

  it('maps JWT errors to 401', () => {
    const err = Object.assign(new Error('jwt expired'), { name: 'TokenExpiredError' });
    expect(run(err).status).to.equal(401);
  });

  it('maps JSON parse errors to 400 without logging the body', () => {
    const err = Object.assign(new Error('bad secret123'), {
      type: 'entity.parse.failed',
      body: '{"password":"secret123"',
    });
    const { req, status } = run(err);
    expect(status).to.equal(400);
    expect(JSON.stringify(req.log.warn.firstCall.args)).to.not.include('secret123');
  });
});
