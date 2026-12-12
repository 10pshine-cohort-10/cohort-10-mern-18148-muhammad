const { expect } = require('chai');
const userRepository = require('../../../src/repositories/user.repository');
const { migrateLatest, truncateAll } = require('../../helpers/db');

const newUser = (overrides = {}) => ({
  name: 'Ali Khan',
  email: 'ali@example.com',
  passwordHash: '$2b$04$hashhashhashhashhashhashhashhashhashhashhashhashhash',
  ...overrides,
});

describe('user.repository (test database)', () => {
  before(migrateLatest);
  beforeEach(truncateAll);

  it('create() stores the user and returns public columns only', async () => {
    const user = await userRepository.create(newUser());

    expect(user).to.include({ name: 'Ali Khan', email: 'ali@example.com' });
    expect(user.id).to.be.a('number');
    expect(user.created_at).to.be.instanceOf(Date);
    expect(user).to.not.have.property('password_hash');
  });

  it('create() lowercases the email', async () => {
    const user = await userRepository.create(newUser({ email: 'Ali@Example.COM' }));

    expect(user.email).to.equal('ali@example.com');
  });

  it('findByEmail() is case-insensitive and includes password_hash for login', async () => {
    await userRepository.create(newUser());

    const found = await userRepository.findByEmail('ALI@example.com');

    expect(found.email).to.equal('ali@example.com');
    expect(found.password_hash).to.be.a('string');
  });

  it('findByEmail() returns undefined for an unknown email', async () => {
    expect(await userRepository.findByEmail('nobody@example.com')).to.equal(undefined);
  });

  it('findById() returns the user without password_hash', async () => {
    const created = await userRepository.create(newUser());

    const found = await userRepository.findById(created.id);

    expect(found.email).to.equal('ali@example.com');
    expect(found).to.not.have.property('password_hash');
  });

  it('findById() returns undefined for a missing id', async () => {
    expect(await userRepository.findById(999999)).to.equal(undefined);
  });

  it('rejects a duplicate email, whatever its letter case (unique violation 23505)', async () => {
    await userRepository.create(newUser());

    let error;
    try {
      await userRepository.create(newUser({ email: 'ALI@EXAMPLE.COM' }));
    } catch (err) {
      error = err;
    }

    expect(error).to.be.an('error');
    expect(error.code).to.equal('23505');
  });
});
