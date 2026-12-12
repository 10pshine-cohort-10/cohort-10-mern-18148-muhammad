const sinon = require('sinon');
const { expect } = require('chai');
const notFound = require('../../../src/middlewares/notFound');
const { NotFoundError } = require('../../../src/utils/errors');

describe('notFound middleware', () => {
  it('passes a NotFoundError naming the method and URL to next()', () => {
    const next = sinon.spy();

    notFound({ method: 'GET', originalUrl: '/api/nope' }, {}, next);

    const error = next.firstCall.args[0];
    expect(error).to.be.instanceOf(NotFoundError);
    expect(error.message).to.equal('Route GET /api/nope not found');
  });
});
