const { rollbackAll, destroy } = require('./db');

// Runs once, after every test file: "migrate latest before, rollback after".
exports.mochaHooks = {
  async afterAll() {
    await rollbackAll();
    await destroy();
  },
};
