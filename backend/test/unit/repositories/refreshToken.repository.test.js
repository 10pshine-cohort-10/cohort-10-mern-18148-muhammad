const { expect } = require('chai');
const userRepository = require('../../../src/repositories/user.repository');
const refreshTokenRepository = require('../../../src/repositories/refreshToken.repository');
const { migrateLatest, truncateAll } = require('../../helpers/db');

const inOneHour = () => new Date(Date.now() + 60 * 60 * 1000);

describe('refreshToken.repository (test database)', () => {
  let alice;
  let bob;

  before(migrateLatest);

  beforeEach(async () => {
    await truncateAll();
    alice = await userRepository.create({ name: 'A', email: 'a@example.com', passwordHash: 'h' });
    bob = await userRepository.create({ name: 'B', email: 'b@example.com', passwordHash: 'h' });
  });

  it('stores a token hash and finds it again', async () => {
    await refreshTokenRepository.create({
      userId: alice.id,
      tokenHash: 'hash-1',
      expiresAt: inOneHour(),
    });

    const found = await refreshTokenRepository.findByHash('hash-1');

    expect(found.user_id).to.equal(alice.id);
    expect(found.revoked_at).to.equal(null);
    expect(found.expires_at).to.be.instanceOf(Date);
  });

  it('returns undefined for an unknown hash', async () => {
    expect(await refreshTokenRepository.findByHash('nope')).to.equal(undefined);
  });

  it('revoke() marks the token revoked, once', async () => {
    await refreshTokenRepository.create({
      userId: alice.id,
      tokenHash: 'hash-2',
      expiresAt: inOneHour(),
    });

    const first = await refreshTokenRepository.revoke({ userId: alice.id, tokenHash: 'hash-2' });
    const second = await refreshTokenRepository.revoke({ userId: alice.id, tokenHash: 'hash-2' });

    expect(first).to.equal(1);
    expect(second).to.equal(0);
    expect((await refreshTokenRepository.findByHash('hash-2')).revoked_at).to.be.instanceOf(Date);
  });

  it('revoke() cannot revoke another user’s token', async () => {
    await refreshTokenRepository.create({
      userId: alice.id,
      tokenHash: 'hash-3',
      expiresAt: inOneHour(),
    });

    const changed = await refreshTokenRepository.revoke({ userId: bob.id, tokenHash: 'hash-3' });

    expect(changed).to.equal(0);
    expect((await refreshTokenRepository.findByHash('hash-3')).revoked_at).to.equal(null);
  });

  it('does not allow the same token hash twice', async () => {
    await refreshTokenRepository.create({
      userId: alice.id,
      tokenHash: 'dup',
      expiresAt: inOneHour(),
    });

    let error;
    try {
      await refreshTokenRepository.create({
        userId: bob.id,
        tokenHash: 'dup',
        expiresAt: inOneHour(),
      });
    } catch (err) {
      error = err;
    }

    expect(error.code).to.equal('23505');
  });
});
