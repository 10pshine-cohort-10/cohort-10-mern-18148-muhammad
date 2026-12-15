// @ts-check

const { expect } = require('chai');
const jwt = require('../../../src/utils/jwt');

/**
 * @typedef {Object} UserFixture
 * @property {number} id
 * @property {string} email
 */

/**
 * @typedef {Object} AccessTokenPayload
 * @property {string} sub
 * @property {string} email
 * @property {number} [iat]
 * @property {number} [exp]
 */

describe('jwt utils', () => {
  it('access token round-trips id and email', () => {
    /** @type {UserFixture} */
    const user = {
      id: 7,
      email: 'a@b.com',
    };

    const token = jwt.signAccessToken(user);

    /** @type {AccessTokenPayload} */
    // @ts-ignore
    const payload = jwt.verifyAccessToken(token);

    expect(payload.sub).to.equal('7');
    expect(payload.email).to.equal('a@b.com');
  });

  it('an access token cannot be used as a refresh token (different secrets)', () => {
    /** @type {UserFixture} */
    const user = {
      id: 7,
      email: 'a@b.com',
    };

    const token = jwt.signAccessToken(user);

    expect(() => jwt.verifyRefreshToken(token)).to.throw();
  });

  it('two refresh tokens for the same user are different', () => {
    const firstToken = jwt.signRefreshToken(1);
    const secondToken = jwt.signRefreshToken(1);

    expect(firstToken).to.not.equal(secondToken);
  });

  it('hashToken is deterministic and does not contain the token', () => {
    const hash = jwt.hashToken('secret-token');

    expect(jwt.hashToken('secret-token')).to.equal(hash);
    expect(hash).to.match(/^[0-9a-f]{64}$/);
    expect(hash).to.not.include('secret-token');
  });

  it('getExpiryDate returns a future date for a fresh refresh token', () => {
    const date = jwt.getExpiryDate(jwt.signRefreshToken(1));

    expect(date.getTime()).to.be.greaterThan(Date.now());
  });
});
