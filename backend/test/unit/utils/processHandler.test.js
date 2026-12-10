const { EventEmitter } = require('events');
const sinon = require('sinon');
const { expect } = require('chai');
const registerProcessHandlers = require('../../../src/utils/processHandlers');

describe('processHandlers', () => {
  let clock;
  beforeEach(() => {
    clock = sinon.useFakeTimers();
  });
  afterEach(() => clock.restore());

  ['unhandledRejection', 'uncaughtException'].forEach((event) => {
    it(`closes the server and exits with 1 on ${event}`, () => {
      const proc = new EventEmitter();
      proc.exit = sinon.spy();
      const server = { close: sinon.stub().yields() };

      registerProcessHandlers(server, proc);
      proc.emit(event, new Error('boom'));

      expect(server.close.calledOnce).to.equal(true);
      expect(proc.exit.calledWith(1)).to.equal(true);
    });
  });
});
