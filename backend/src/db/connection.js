const knex = require('knex');
const knexfile = require('../../knexfile');
const config = require('../config');
const logger = require('../utils/logger');

const db = knex(knexfile[config.nodeEnv]);

/**
 * Runs a trivial query to prove the database is reachable.
 * Logs the result and returns true/false; it never throws.
 */
const testConnection = async () => {
  const { host, port, database } = db.client.config.connection;

  try {
    await db.raw('SELECT 1');
    logger.info({ host, port, database }, 'Database connection established');
    return true;
  } catch (err) {
    logger.error({ err, host, port, database }, 'Database connection failed');
    return false;
  }
};

/** Closes the connection pool (used on graceful shutdown and in tests). */
const closeConnection = async () => {
  await db.destroy();
  logger.info('Database connection closed');
};

module.exports = db;
module.exports.testConnection = testConnection;
module.exports.closeConnection = closeConnection;
