const bcrypt = require('bcrypt');
const sinon = require('sinon');
const { expect } = require('chai');
const userRepository = require('../../../src/repositories/user.repository');
const refreshTokenRepository = require('../../../src/repositories/refreshToken.repository');
const authService = require('../../../src/services/auth.service');
const jwt = require('../../../src/utils/jwt');
const { ConflictError, UnauthorizedError } = require('../../../src/utils/errors');

const newUserRow = { id: 1, name: 'Ali Khan', email: 'ali@example.com' };
const signupInput = { name: 'Ali Khan', email: 'ali@example.com', password: 'Passw0rdX' };

describe('auth.service', () => {
  beforeEach(() => {
    sinon.stub(refreshTokenRepository, 'create').resolves();
  });

  afterEach(() => sinon.restore());

  describe('signup', () => {
    it('creates the user and returns public user data with tokens', async () => {
      sinon.stub(userRepository, 'findByEmail').resolves(undefined);
      sinon.stub(userRepository, 'create').resolves({ ...newUserRow, created_at: 'now' });

      const result = await authService.signup(signupInput);

      expect(result.user).to.deep.include({ id: 1, email: 'ali@example.com' });
      expect(result.user).to.not.have.property('password_hash');
      expect(result.accessToken).to.be.a('string');
      expect(result.refreshToken).to.be.a('string');
      expect(refreshTokenRepository.create.calledOnce).to.equal(true);
    });

    it('stores a bcrypt hash, never the plain password', async () => {
      sinon.stub(userRepository, 'findByEmail').resolves(undefined);
      const create = sinon.stub(userRepository, 'create').resolves(newUserRow);

      await authService.signup(signupInput);

      const { passwordHash } = create.firstCall.args[0];
      expect(passwordHash).to.not.equal(signupInput.password);
      expect(await bcrypt.compare(signupInput.password, passwordHash)).to.equal(true);
    });

    it('stores only a hash of the refresh token', async () => {
      sinon.stub(userRepository, 'findByEmail').resolves(undefined);
      sinon.stub(userRepository, 'create').resolves(newUserRow);

      const { refreshToken } = await authService.signup(signupInput);

      const { tokenHash } = refreshTokenRepository.create.firstCall.args[0];
      expect(tokenHash).to.equal(jwt.hashToken(refreshToken));
      expect(tokenHash).to.not.equal(refreshToken);
    });

    it('rejects a duplicate email with ConflictError', async () => {
      sinon.stub(userRepository, 'findByEmail').resolves(newUserRow);
      const create = sinon.stub(userRepository, 'create');

      let error;
      try {
        await authService.signup(signupInput);
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(ConflictError);
      expect(create.called).to.equal(false);
    });

    it('turns a database unique violation (race condition) into ConflictError', async () => {
      sinon.stub(userRepository, 'findByEmail').resolves(undefined);
      sinon
        .stub(userRepository, 'create')
        .rejects(Object.assign(new Error('dup'), { code: '23505' }));

      let error;
      try {
        await authService.signup(signupInput);
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(ConflictError);
    });
  });

  describe('login', () => {
    let passwordHash;

    before(async () => {
      passwordHash = await bcrypt.hash('Passw0rdX', 4);
    });

    it('returns user and tokens for correct credentials', async () => {
      sinon
        .stub(userRepository, 'findByEmail')
        .resolves({ ...newUserRow, password_hash: passwordHash });

      const result = await authService.login({ email: 'ali@example.com', password: 'Passw0rdX' });

      expect(result.user.email).to.equal('ali@example.com');
      expect(result.user).to.not.have.property('password_hash');
      expect(result.accessToken).to.be.a('string');
    });

    it('rejects a wrong password with a generic UnauthorizedError', async () => {
      sinon
        .stub(userRepository, 'findByEmail')
        .resolves({ ...newUserRow, password_hash: passwordHash });

      let error;
      try {
        await authService.login({ email: 'ali@example.com', password: 'WrongPass1' });
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(UnauthorizedError);
      expect(error.message).to.equal('Invalid email or password');
    });

    it('gives the same error for an unknown email (no user enumeration)', async () => {
      sinon.stub(userRepository, 'findByEmail').resolves(undefined);

      let error;
      try {
        await authService.login({ email: 'nobody@example.com', password: 'Passw0rdX' });
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(UnauthorizedError);
      expect(error.message).to.equal('Invalid email or password');
    });
  });

  describe('refresh', () => {
    const futureDate = () => new Date(Date.now() + 60 * 60 * 1000);

    it('issues a new access token for a valid, unrevoked refresh token', async () => {
      const token = jwt.signRefreshToken(1);
      sinon
        .stub(refreshTokenRepository, 'findByHash')
        .resolves({ revoked_at: null, expires_at: futureDate() });
      sinon.stub(userRepository, 'findById').resolves(newUserRow);

      const result = await authService.refresh(token);

      expect(jwt.verifyAccessToken(result.accessToken).sub).to.equal('1');
    });

    it('rejects a revoked refresh token', async () => {
      const token = jwt.signRefreshToken(1);
      sinon
        .stub(refreshTokenRepository, 'findByHash')
        .resolves({ revoked_at: new Date(), expires_at: futureDate() });

      let error;
      try {
        await authService.refresh(token);
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(UnauthorizedError);
    });

    it('rejects a token that is not stored in the database', async () => {
      sinon.stub(refreshTokenRepository, 'findByHash').resolves(undefined);

      let error;
      try {
        await authService.refresh(jwt.signRefreshToken(1));
      } catch (err) {
        error = err;
      }

      expect(error).to.be.instanceOf(UnauthorizedError);
    });

    it('rejects a missing or malformed token', async () => {
      for (const bad of [undefined, 'not-a-jwt']) {
        let error;
        try {
          await authService.refresh(bad);
        } catch (err) {
          error = err;
        }
        expect(error).to.be.instanceOf(UnauthorizedError);
      }
    });
  });

  describe('logout', () => {
    it('revokes the given refresh token for that user', async () => {
      const revoke = sinon.stub(refreshTokenRepository, 'revoke').resolves(1);

      await authService.logout({ userId: 5, refreshToken: 'abc' });

      expect(revoke.calledOnceWith({ userId: 5, tokenHash: jwt.hashToken('abc') })).to.equal(true);
    });

    it('does nothing when there is no refresh token', async () => {
      const revoke = sinon.stub(refreshTokenRepository, 'revoke');

      await authService.logout({ userId: 5, refreshToken: undefined });

      expect(revoke.called).to.equal(false);
    });
  });
});
