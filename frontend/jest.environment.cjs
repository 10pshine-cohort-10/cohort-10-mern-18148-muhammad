// Used by Jest only (see jest.config.js).
const FixedJSDOMEnvironment = require('jest-fixed-jsdom');

/**
 * jest-fixed-jsdom gives tests Node's Request/fetch, but leaves jsdom's AbortController.
 * react-router passes an AbortSignal to `new Request(...)` on every navigation, and newer Node
 * versions reject a signal that comes from jsdom ("Expected signal to be an instance of
 * AbortSignal"). Using Node's AbortController/AbortSignal in the tests fixes that.
 */
class Environment extends FixedJSDOMEnvironment {
  constructor(...args) {
    super(...args);
    this.global.AbortController = AbortController;
    this.global.AbortSignal = AbortSignal;
  }
}

module.exports = Environment;
