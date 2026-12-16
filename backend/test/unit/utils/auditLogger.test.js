const sinon = require('sinon');
const { expect } = require('chai');
const logger = require('../../../src/utils/logger');
const { audit, AUDIT_ACTIONS } = require('../../../src/utils/auditLogger');

describe('auditLogger', () => {
  afterEach(() => sinon.restore());

  it('logs the action, user id and request id through logger.info', () => {
    const spy = sinon.spy(logger, 'info');
    const req = { id: 'req-1', user: { id: 7 } };

    audit(req, AUDIT_ACTIONS.NOTE_CREATED, { noteId: 42 });

    expect(spy.calledOnce).to.equal(true);
    const [payload, message] = spy.firstCall.args;
    expect(payload).to.include({
      audit: true,
      action: 'NOTE_CREATED',
      userId: 7,
      requestId: 'req-1',
      noteId: 42,
    });
    expect(message).to.equal('AUDIT NOTE_CREATED');
  });

  it('uses the per-request logger (req.log) when available', () => {
    const reqLog = { info: sinon.spy() };
    const spy = sinon.spy(logger, 'info');

    audit({ id: 'req-2', log: reqLog }, AUDIT_ACTIONS.USER_LOGIN);

    expect(reqLog.info.calledOnce).to.equal(true);
    expect(reqLog.info.firstCall.args[0]).to.include({ action: 'USER_LOGIN' });
    expect(spy.called).to.equal(false);
  });

  it('works for unauthenticated actions (no user)', () => {
    const spy = sinon.spy(logger, 'info');

    audit({ id: 'req-3' }, AUDIT_ACTIONS.USER_LOGIN_FAILED, { email: 'a@b.com' });

    const [payload] = spy.firstCall.args;
    expect(payload.userId).to.equal(undefined);
    expect(payload.email).to.equal('a@b.com');
  });

  it('uses meta.userId when the request is not authenticated yet (signup, login)', () => {
    const spy = sinon.spy(logger, 'info');

    audit({ id: 'req-5' }, AUDIT_ACTIONS.USER_LOGIN, { userId: 9 });

    expect(spy.firstCall.args[0].userId).to.equal(9);
  });

  it('does not let meta override the action', () => {
    const spy = sinon.spy(logger, 'info');

    audit({ id: 'req-4' }, AUDIT_ACTIONS.NOTE_DELETED, { action: 'SOMETHING_ELSE' });

    expect(spy.firstCall.args[0].action).to.equal('NOTE_DELETED');
  });
});
