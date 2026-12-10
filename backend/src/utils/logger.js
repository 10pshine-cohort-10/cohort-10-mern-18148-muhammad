// @ts-check

const path = require('path'); // Node.js built-in module
const pino = require('pino');
const config = require('../config');

const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'res.headers["set-cookie"]',
  'password',
  'token',
  'refreshToken',
  '*.password',
  '*.token',
  '*.refreshToken',
];

const REDACT_CENSOR = '[Redacted]';

/**
 * Allowed Pino log levels.
 *
 * @typedef {'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' | 'silent'} LogLevel
 */

/**
 * Options passed to the pino-roll transport.
 * pino-roll does not provide its own TypeScript declaration file,
 * so this JSDoc defines the options used by this application.
 *
 * @typedef {object} PinoRollOptions
 * @property {string} file
 * @property {string} frequency
 * @property {string} dateFormat
 * @property {string} size
 * @property {boolean} mkdir
 * @property {{ count: number, removeOtherLogFiles: boolean }} limit
 */

/**
 * Pino-roll transport target.
 *
 * @typedef {import('pino').TransportTargetOptions<PinoRollOptions>} PinoRollTarget
 */

/**
 * Builds the console transport configuration.
 *
 * @param {LogLevel} level
 * @returns {import('pino').TransportTargetOptions}
 */
const buildConsoleTarget = (level) =>
  config.nodeEnv === 'development'
    ? {
        target: 'pino-pretty',
        level,
        options: {
          Colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : {
        target: 'pino/file',
        level,
        options: { destination: 1 },
      };

/**
 * Builds the rotating file transport configuration.
 *
 * @param {LogLevel} level - Minimum log level for the transport.
 * @returns {PinoRollTarget} Pino-roll transport configuration.
 */
const buildFileTarget = (level) => ({
  target: 'pino-roll',
  level,
  options: {
    file: path.resolve(process.cwd(), config.logDir, 'app'),
    frequency: 'daily',
    dateFormat: 'yyyy-MM-dd',
    size: '10m',
    mkdir: true,
    limit: { count: 14, removeOtherLogFiles: true },
  },
});

/**
 * Builds the Pino logger options.
 *
 * @returns {import('pino').LoggerOptions}
 */
const buildOptions = () => {
  const isTest = config.nodeEnv === 'test';
  const level = isTest ? 'silent' : config.logLevel;

  /** @type {import('pino').LoggerOptions} */
  const options = {
    level,
    redact: {
      paths: REDACT_PATHS,
      censor: REDACT_CENSOR,
    },
  };

  // Tests stay silent and never start transport worker threads or write files.
  if (!isTest) {
    /** @type {import('pino').TransportTargetOptions[]} */
    const targets = [buildConsoleTarget(level)];

    if (config.logToFile) {
      targets.push(buildFileTarget(level));
    }

    options.transport = { targets };
  }

  return options;
};

const logger = pino(buildOptions());

module.exports = Object.assign(logger, {
  redactPaths: REDACT_PATHS,
  redactCensor: REDACT_CENSOR,
});
