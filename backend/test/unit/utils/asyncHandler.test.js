const sinon = require('sinon');
const { expect } = require('chai');
const asyncHandler = require('../../../src/utils/asyncHandler');

describe('asyncHandler', () => {
  it('forwards a rejected promise to next()', async () => {
    const error = new Error('boom');
    const next = sinon.spy();
    await asyncHandler(async () => {
      throw error;
    })({}, {}, next);
    expect(next.calledOnceWithExactly(error)).to.equal(true);
  });

  it('does not call next() on success', async () => {
    const next = sinon.spy();
    await asyncHandler(async () => 'ok')({}, {}, next);
    expect(next.called).to.equal(false);
  });
});
