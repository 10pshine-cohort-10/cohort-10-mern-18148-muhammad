const path = require('path'); // nodejs built in module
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

// console transport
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

const buildOptions = () => {
  const isTest = config.nodeEnv === 'test';
  const level = isTest ? 'silent' : config.logLevel;

  const options = {
    level,
    redact: {
      paths: REDACT_PATHS,
      censor: REDACT_CENSOR,
    },
  };

  // Tests stay silent and never start transport worker threads or write files.
  if (!isTest) {
    const targets = [buildConsoleTarget(level)];
    if (config.logToFile) targets.push(buildFileTarget(level));
    options.transport = { targets };
  }

  return options;
};

const logger = pino(buildOptions());
module.exports = logger;
module.exports.redactPaths = REDACT_PATHS;
module.exports.redactCensor = REDACT_CENSOR;
