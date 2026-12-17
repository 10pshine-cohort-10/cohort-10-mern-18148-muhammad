const { expect } = require('chai');
const sinon = require('sinon');
const jwtUtils = require('../../../src/utils/jwt');
const realtime = require('../../../src/socket');

const makeSocket = (auth) => ({
  id: 'sock-1',
  handshake: { auth },
  data: {},
  join: sinon.stub(),
  on: sinon.stub(),
});

describe('socket', () => {
  afterEach(() => {
    sinon.restore();
    realtime.setIo(null);
  });

  describe('authenticateSocket', () => {
    it('rejects a handshake without a token', () => {
      const next = sinon.stub();

      realtime.authenticateSocket(makeSocket({}), next);

      expect(next.firstCall.args[0]).to.be.instanceOf(Error);
      expect(next.firstCall.args[0].message).to.equal('Unauthorized');
    });

    it('rejects an invalid or expired token', () => {
      sinon.stub(jwtUtils, 'verifyAccessToken').throws(new Error('jwt expired'));
      const next = sinon.stub();

      realtime.authenticateSocket(makeSocket({ token: 'bad' }), next);

      expect(next.firstCall.args[0].message).to.equal('Unauthorized');
    });

    it('rejects a token whose subject is not a user id', () => {
      sinon.stub(jwtUtils, 'verifyAccessToken').returns({ sub: 'abc', email: 'a@b.c' });
      const next = sinon.stub();

      realtime.authenticateSocket(makeSocket({ token: 'weird' }), next);

      expect(next.firstCall.args[0].message).to.equal('Unauthorized');
    });

    it('accepts a valid token and stores the user taken from it', () => {
      sinon.stub(jwtUtils, 'verifyAccessToken').returns({ sub: '7', email: 'ali@example.com' });
      const socket = makeSocket({ token: 'good' });
      const next = sinon.stub();

      realtime.authenticateSocket(socket, next);

      sinon.assert.calledOnceWithExactly(next);
      expect(socket.data.user).to.deep.equal({ id: 7, email: 'ali@example.com' });
    });
  });

  describe('handleConnection', () => {
    it('joins the private room of the user', () => {
      const socket = makeSocket({});
      socket.data.user = { id: 7, email: 'ali@example.com' };

      realtime.handleConnection(socket);

      sinon.assert.calledOnceWithExactly(socket.join, 'user:7');
      expect(socket.on.firstCall.args[0]).to.equal('disconnect');
    });
  });

  describe('emitToUser', () => {
    const makeIo = () => {
      const emit = sinon.stub();
      return { to: sinon.stub().returns({ emit }), emit };
    };

    it('sends the event only to the room of that user', () => {
      const io = makeIo();
      realtime.setIo(io);

      realtime.emitToUser(7, 'note:created', { id: 1 });

      sinon.assert.calledOnceWithExactly(io.to, 'user:7');
      sinon.assert.calledOnceWithExactly(io.emit, 'note:created', { id: 1 });
    });

    it('uses a different room for a different user', () => {
      const io = makeIo();
      realtime.setIo(io);

      realtime.emitToUser(7, 'note:updated', { id: 1 });
      realtime.emitToUser(8, 'note:updated', { id: 2 });

      expect(io.to.firstCall.args[0]).to.equal('user:7');
      expect(io.to.secondCall.args[0]).to.equal('user:8');
    });

    it('does nothing when Socket.IO is not running', () => {
      expect(() => realtime.emitToUser(7, 'note:created', { id: 1 })).to.not.throw();
    });

    it('never throws when sending fails', () => {
      realtime.setIo({ to: sinon.stub().throws(new Error('boom')) });

      expect(() => realtime.emitToUser(7, 'note:created', { id: 1 })).to.not.throw();
    });
  });
});
