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
  const logger = require('./utils/logger');
  const registerProcessHandlers = require('./utils/processHandlers');
  const { testConnection, closeConnection } = require('./db/connection');
  const { initSocket, closeSocket } = require('./socket');

  const server = app.listen(config.port, () => {
    logger.info(
      { port: config.port, env: config.nodeEnv },
      'Server started',
      testConnection(),
    );
  });

  // Live updates (PR-21): Socket.IO shares the HTTP server and its port.
  initSocket(server);

  registerProcessHandlers(server);

  const shutdown = (signal) => {
    logger.info({ signal }, 'Shutdown signal received, closing Server');
    closeSocket();
    server.close(async () => {
      await closeConnection();
      logger.info('Server Closed');
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

start();
