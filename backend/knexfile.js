const path = require('path');
const config = require('./src/config');

const buildConnection = (database) => ({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database,
});

const base = {
  client: 'pg',
  migrations: {
    directory: path.join(__dirname, 'src', 'db', 'migrations'),
    tableName: 'knex_migrations',
  },
  seeds: {
    directory: path.join(__dirname, 'src', 'db', 'seeds'),
  },
};

// One config per NODE_ENV. The knex CLI picks the one matching NODE_ENV
// (development by default); the app does the same in src/db/connection.js.
module.exports = {
  development: {
    ...base,
    connection: buildConnection(config.db.name),
    pool: { min: 2, max: 10 },
    // Demo data may only be seeded in development.
    allowDemoSeed: true,
  },
  test: {
    ...base,
    connection: buildConnection(config.db.nameTest),
    pool: { min: 0, max: 5 },
  },
  production: {
    ...base,
    connection: buildConnection(config.db.name),
    pool: { min: 2, max: 20 },
  },
};
