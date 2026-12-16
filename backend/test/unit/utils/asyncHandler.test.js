const sinon = require('sinon');
const { expect } = require('chai');
const asyncHandler = require('../../../src/utils/asyncHandler');

describe('asyncHandler', () => {
  it('forwards a rejected promise to next()', async () => {
    const error = new Error('boom');
    const next = sinon.spy();

    try {
      await asyncHandler(async () => {
        throw error;
      })({}, {}, next);
    } catch (err) {
      // asyncHandler ko error next() ko dena chahiye. Agar yahan throw aaye to test fail ho.
      throw err;
    }

    expect(next.calledOnceWithExactly(error)).to.equal(true);
  });

  it('does not call next() on success', async () => {
    const next = sinon.spy();

    try {
      await asyncHandler(async () => 'ok')({}, {}, next);
    } catch (err) {
      // Success path mein koi error nahi aana chahiye.
      throw err;
    }

    expect(next.called).to.equal(false);
  });
});
