const config = require('../../src/config');
const db = require('../../src/db/connection');

let migrated = false;

// Database tests delete data. This guard makes it impossible to run them on a real database.
const assertTestDatabase = () => {
  const { database } = db.client.config.connection;
  if (config.nodeEnv !== 'test' || !/test/i.test(database)) {
    throw new Error(`Refusing to run database tests against "${database}" (not a test database)`);
  }
};

const connectionHelp = (err) =>
  new Error(
    `Cannot reach the test database (${err.code || err.message}).\n` +
      'Start PostgreSQL and create the test database (see docs/database.md), then run again.'
  );

/** Applies all migrations to the test database. Safe to call from many test files. */
const migrateLatest = async () => {
  assertTestDatabase();
  try {
    await db.migrate.latest();
  } catch (err) {
    if (['ECONNREFUSED', '3D000', '28P01', 'ENOTFOUND'].includes(err.code))
      throw connectionHelp(err);
    throw err;
  }
  migrated = true;
};

/** Empties every table and restarts the id counters, so each test starts from nothing. */
const truncateAll = async () => {
  assertTestDatabase();
  await db.raw('TRUNCATE TABLE refresh_tokens, notes, users RESTART IDENTITY CASCADE');
};

/** Undoes all migrations, but only if this run created the schema. Used once, at the very end. */
const rollbackAll = async () => {
  if (!migrated) return;
  assertTestDatabase();
  await db.migrate.rollback(undefined, true);
};

const destroy = () => db.destroy();

module.exports = { db, migrateLatest, truncateAll, rollbackAll, destroy };
