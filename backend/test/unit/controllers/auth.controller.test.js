const sinon = require('sinon');
const { expect } = require('chai');
const authController = require('../../../src/controllers/auth.controller');
const authService = require('../../../src/services/auth.service');
const asyncHandler = require('../../../src/utils/asyncHandler');
const { UnauthorizedError, ConflictError } = require('../../../src/utils/errors');
const { mockReq, mockRes } = require('../../helpers/mockHttp');

const tokens = {
  user: { id: 1, email: 'ali@example.com' },
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  refreshTokenExpiresAt: new Date('2027-01-01'),
};

const auditedActions = (req) => req.log.info.getCalls().map((call) => call.args[0].action);

describe('auth.controller', () => {
  afterEach(() => sinon.restore());

  describe('signup', () => {
    it('returns 201 with the user and access token', async () => {
      sinon.stub(authService, 'signup').resolves(tokens);
      const req = mockReq({
        body: { name: 'Ali', email: 'ali@example.com', password: 'Passw0rdX' },
      });
      const res = mockRes();

      await authController.signup(req, res);

      expect(authService.signup).to.have.been.calledOnceWith(req.body);
      expect(res.status).to.have.been.calledWith(201);
      expect(res.json).to.have.been.calledWith({
        success: true,
        data: { user: tokens.user, accessToken: 'access-token' },
      });
    });

    it('sets the refresh token as a secure httpOnly cookie, never in the body', async () => {
      sinon.stub(authService, 'signup').resolves(tokens);
      const res = mockRes();

      await authController.signup(mockReq(), res);

      const [name, value, options] = res.cookie.firstCall.args;
      expect(name).to.equal('refreshToken');
      expect(value).to.equal('refresh-token');
      expect(options).to.include({ httpOnly: true, sameSite: 'strict', path: '/api/auth' });
      expect(options.expires).to.equal(tokens.refreshTokenExpiresAt);
      expect(JSON.stringify(res.json.firstCall.args[0])).to.not.include('refresh-token');
    });

    it('writes a USER_SIGNUP audit log with the new user id', async () => {
      sinon.stub(authService, 'signup').resolves(tokens);
      const req = mockReq({ user: undefined }); // not authenticated yet: the id comes from the result

      await authController.signup(req, mockRes());

      expect(auditedActions(req)).to.deep.equal(['USER_SIGNUP']);
      expect(req.log.info.firstCall.args[0].userId).to.equal(1);
    });

    it('passes service errors to next() when wrapped by asyncHandler', async () => {
      const error = new ConflictError('Email is already registered');
      sinon.stub(authService, 'signup').rejects(error);
      const next = sinon.spy();

      await asyncHandler(authController.signup)(mockReq(), mockRes(), next);

      expect(next).to.have.been.calledOnceWith(error);
    });
  });

  describe('login', () => {
    it('returns 200, sets the cookie and writes a USER_LOGIN audit log', async () => {
      sinon.stub(authService, 'login').resolves(tokens);
      const req = mockReq({ user: undefined, body: { email: 'ali@example.com', password: 'x' } });
      const res = mockRes();

      await authController.login(req, res);

      expect(res.status).to.have.been.calledWith(200);
      expect(res.cookie).to.have.been.calledOnce;
      expect(auditedActions(req)).to.deep.equal(['USER_LOGIN']);
    });

    it('logs USER_LOGIN_FAILED with the email (never the password) on bad credentials', async () => {
      sinon.stub(authService, 'login').rejects(new UnauthorizedError('Invalid email or password'));
      const req = mockReq({ body: { email: 'ali@example.com', password: 'secret-password' } });
      const next = sinon.spy();

      await asyncHandler(authController.login)(req, mockRes(), next);

      expect(next.firstCall.args[0]).to.be.instanceOf(UnauthorizedError);
      const logged = req.log.info.firstCall.args[0];
      expect(logged.action).to.equal('USER_LOGIN_FAILED');
      expect(logged.email).to.equal('ali@example.com');
      expect(JSON.stringify(logged)).to.not.include('secret-password');
    });

    it('does not write a failed-login audit log for unexpected errors', async () => {
      sinon.stub(authService, 'login').rejects(new Error('database down'));
      const req = mockReq({ body: { email: 'ali@example.com', password: 'x' } });
      const next = sinon.spy();

      await asyncHandler(authController.login)(req, mockRes(), next);

      expect(next).to.have.been.calledOnce;
      expect(req.log.info).to.not.have.been.called;
    });
  });

  describe('refresh', () => {
    it('reads the refresh cookie and returns a new access token', async () => {
      sinon.stub(authService, 'refresh').resolves({ accessToken: 'new-access' });
      const req = mockReq({ cookies: { refreshToken: 'cookie-token' } });
      const res = mockRes();

      await authController.refresh(req, res);

      expect(authService.refresh).to.have.been.calledOnceWith('cookie-token');
      expect(res.status).to.have.been.calledWith(200);
      expect(res.json).to.have.been.calledWith({
        success: true,
        data: { accessToken: 'new-access' },
      });
    });

    it('passes an invalid-token error to next()', async () => {
      const error = new UnauthorizedError('Invalid or expired refresh token');
      sinon.stub(authService, 'refresh').rejects(error);
      const next = sinon.spy();

      await asyncHandler(authController.refresh)(mockReq(), mockRes(), next);

      expect(next).to.have.been.calledOnceWith(error);
    });
  });

  describe('logout', () => {
    it('revokes the token for the logged-in user, clears the cookie and audits', async () => {
      sinon.stub(authService, 'logout').resolves();
      const req = mockReq({ cookies: { refreshToken: 'cookie-token' } });
      const res = mockRes();

      await authController.logout(req, res);

      expect(authService.logout).to.have.been.calledOnceWith({
        userId: 7,
        refreshToken: 'cookie-token',
      });
      expect(res.clearCookie).to.have.been.calledWith('refreshToken');
      expect(res.status).to.have.been.calledWith(200);
      expect(auditedActions(req)).to.deep.equal(['USER_LOGOUT']);
    });
  });

  describe('me', () => {
    it('returns the profile of req.user', async () => {
      sinon.stub(authService, 'getProfile').resolves({ id: 7, email: 'user@example.com' });
      const res = mockRes();

      await authController.me(mockReq(), res);

      expect(authService.getProfile).to.have.been.calledOnceWith(7);
      expect(res.status).to.have.been.calledWith(200);
      expect(res.json.firstCall.args[0].data.user.id).to.equal(7);
    });
  });
});
