const { Writable } = require('stream');
const pino = require('pino');
const { expect } = require('chai');
const logger = require('../../../src/utils/logger');

// Group Related tests
describe('logger', () => {
  // Define one individual test
  it('is Silent when NODE_ENV=test', () => {
    expect(logger.level).to.equal('silent');
  });

  it('redacts password, token and auth headers', () => {
    expect(logger.redactPaths).to.include.members([
      'req.headers.authorization',
      'req.headers.cookie',
      '*.password',
      '*.token',
      '*.refreshToken',
    ]);
  });

  it('Replace secret values with [Redacted] in the output', () => {
    let output = '';

    const stream = new Writable({
      write(chunk, _enc, cb) {
        output += chunk.toString();
        cb();
      },
    });

    const testLogger = pino(
      { redact: { paths: logger.redactPaths, censor: logger.redactCensor } },
      stream
    );

    testLogger.info({
      req: { headers: { authorization: 'Bearer secret-token', cookie: 'sid=abc' } },
      body: { password: 'hunter2', refreshToken: 'refresh-secret' },
    });

    expect(output).to.not.include('secret-token');
    expect(output).to.not.include('hunter2');
    expect(output).to.not.include('refresh-secret');
    expect(output).to.not.include('sid=abc');
    expect(output).to.include('[Redacted]');
  });
});
