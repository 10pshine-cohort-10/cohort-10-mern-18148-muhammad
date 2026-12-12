const start = () => {
  let config;
  try {
    config = require('./config');
  } catch (err) {
    // Logger (Pino) is added in PR-03, so report config errors on stderr for now.
    process.stderr.write(`${err.message}\n`);
    process.exitCode = 1;
    return;
  }

  const app = require('./app');

  app.listen(config.port, () => {
    process.stdout.write(`Server running on port ${config.port} (${config.nodeEnv})\n`);
  });
};

start();
