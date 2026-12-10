const logger = require('./logger');

const FORCE_EXIT_MS = 10000;

// Last line of defence: log, stop accepting requests, then exit(1).
const registerProcessHandlers = (server, proc = process) => {
  let exiting = false;

  const crash = (event) => (err) => {
    logger.fatal({ err, event }, 'Fatal error, shutting down');
    if (exiting) return;
    exiting = true;
    setTimeout(() => proc.exit(1), FORCE_EXIT_MS).unref();
    server.close(() => proc.exit(1));
  };

  proc.on('unhandledRejection', crash('unhandledRejection'));
  proc.on('uncaughtException', crash('uncaughtException'));
};

module.exports = registerProcessHandlers;
