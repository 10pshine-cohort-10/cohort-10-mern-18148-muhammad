const sinon = require('sinon');
const { expect } = require('chai');
const { db, migrateLatest } = require('../helpers/db');
const logger = require('../../src/utils/logger');
const { testConnection, closeConnection } = require('../../src/db/connection');

describe('db/connection (test database)', () => {
  before(migrateLatest);
  afterEach(() => sinon.restore());

  it('testConnection() returns true and logs success when the database answers', async () => {
    const info = sinon.spy(logger, 'info');

    const ok = await testConnection();

    expect(ok).to.equal(true);
    expect(info.firstCall.args[1]).to.equal('Database connection established');
  });

  it('testConnection() returns false and logs an error instead of throwing', async () => {
    sinon.stub(db, 'raw').rejects(new Error('connection refused'));
    const error = sinon.spy(logger, 'error');

    const ok = await testConnection();

    expect(ok).to.equal(false);
    expect(error.firstCall.args[1]).to.equal('Database connection failed');
  });

  it('testConnection() never logs the database password', async () => {
    sinon.stub(db, 'raw').rejects(new Error('boom'));
    const error = sinon.spy(logger, 'error');

    await testConnection();

    expect(JSON.stringify(error.firstCall.args[0])).to.not.include(process.env.DB_PASSWORD);
  });

  it('closeConnection() closes the pool', async () => {
    const destroy = sinon.stub(db, 'destroy').resolves(); // the real pool is closed once, at the very end

    await closeConnection();

    expect(destroy).to.have.been.calledOnce;
  });
});
