const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { expect } = require('chai');

const CONFIG_MODULE = path.join(__dirname, '..', '..', '..', 'src', 'config');

const VALID_ENV = {
  PORT: '5000',
  NODE_ENV: 'development',
  DB_HOST: 'localhost',
  DB_PORT: '5432',
  DB_USER: 'u',
  DB_PASSWORD: 'p',
  DB_NAME: 'n',
  JWT_ACCESS_SECRET: 'a',
  JWT_REFRESH_SECRET: 'r',
  CLIENT_URL: 'http://localhost:5173',
};

// The config module validates process.env when it is loaded, so each case loads it in a
// fresh Node process with exactly the environment we want. The process runs from the OS temp
// folder, where there is no .env file, so a developer's own .env can never change the result.
const loadConfig = (env) => {
  const script = `console.log(JSON.stringify(require(${JSON.stringify(CONFIG_MODULE)})))`;
  try {
    const out = execFileSync(process.execPath, ['-e', script], {
      cwd: os.tmpdir(),
      env: { PATH: process.env.PATH, ...env },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { config: JSON.parse(out) };
  } catch (err) {
    return { error: err.stderr.toString() };
  }
};

describe('config (fail fast on a bad environment)', () => {
  it('loads a valid environment and applies defaults', () => {
    const { config } = loadConfig(VALID_ENV);

    expect(config.port).to.equal(5000);
    expect(config.logLevel).to.equal('info');
    expect(config.rateLimit).to.deep.equal({ windowMs: 900000, max: 100, authMax: 5 });
    expect(config.jwt.accessExpires).to.equal('15m');
    expect(config.db.nameTest).to.equal('n_test');
  });

  it('lists every missing variable by name', () => {
    const { error } = loadConfig({ ...VALID_ENV, JWT_ACCESS_SECRET: '', DB_HOST: '' });

    expect(error).to.include('Missing required environment variables');
    expect(error).to.include('JWT_ACCESS_SECRET');
    expect(error).to.include('DB_HOST');
  });

  it('rejects an unknown NODE_ENV', () => {
    const { error } = loadConfig({ ...VALID_ENV, NODE_ENV: 'staging' });

    expect(error).to.include('NODE_ENV must be one of');
  });

  it('rejects a PORT that is not a positive integer', () => {
    const { error } = loadConfig({ ...VALID_ENV, PORT: 'abc' });

    expect(error).to.include('PORT must be a positive integer');
  });

  it('rejects an invalid optional number such as RATE_LIMIT_MAX', () => {
    const { error } = loadConfig({ ...VALID_ENV, RATE_LIMIT_MAX: '-5' });

    expect(error).to.include('RATE_LIMIT_MAX must be a non-negative integer');
  });

  it('reads optional settings when they are set', () => {
    const { config } = loadConfig({ ...VALID_ENV, AUTH_RATE_LIMIT_MAX: '9', TRUST_PROXY: '1' });

    expect(config.rateLimit.authMax).to.equal(9);
    expect(config.trustProxy).to.equal(1);
  });
});
