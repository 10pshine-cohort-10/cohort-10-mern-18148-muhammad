const sinon = require('sinon');

/** A fake Express response where every method records its calls and can be chained. */
const mockRes = () => {
  const res = {};
  ['status', 'json', 'send', 'cookie', 'clearCookie'].forEach((method) => {
    res[method] = sinon.stub().returns(res);
  });
  return res;
};

/** A fake request. `log.info` lets tests see what the audit logger wrote. */
const mockReq = (overrides = {}) => ({
  id: 'test-request-id',
  body: {},
  params: {},
  query: {},
  cookies: {},
  user: { id: 7, email: 'user@example.com' },
  log: { info: sinon.spy(), warn: sinon.spy(), error: sinon.spy() },
  ...overrides,
});

module.exports = { mockReq, mockRes };
