const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const config = require('./config');
const swaggerSpec = require('./docs/swagger');
const requestLogger = require('./middlewares/requestLogger');
const { generalLimiter, loginLimiter, signupLimiter } = require('./middlewares/rateLimiter');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const routes = require('./routes');

const app = express();
app.disable('x-powered-by');

// How many reverse proxies sit in front of the app; needed for correct client IPs.
app.set('trust proxy', config.trustProxy);

app.use(requestLogger);

// API docs. Swagger UI needs inline styles and scripts, so this one path gets a relaxed
// Content-Security-Policy. It is still enabled; every other directive stays at helmet's default.
const docsCsp = {
  directives: {
    ...helmet.contentSecurityPolicy.getDefaultDirectives(),
    'script-src': ["'self'", "'unsafe-inline'"],
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:'],
    'upgrade-insecure-requests': null,
  },
};

app.get('/api/docs.json', (_req, res) => res.json(swaggerSpec));
app.use(
  '/api/docs',
  helmet({ contentSecurityPolicy: docsCsp }),
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, { customSiteTitle: 'Notes App API' })
);

app.use(helmet());

// Only the frontend origin may call the API from a browser. Requests without an Origin
// header (curl, Postman, server-to-server) are not browser requests and are allowed.
app.use(
  cors({
    origin: (origin, callback) => callback(null, !origin || origin === config.clientUrl),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  })
);

app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());

app.use('/api', generalLimiter);
app.post('/api/auth/login', loginLimiter);
app.post('/api/auth/signup', signupLimiter);

app.use('/api', routes);

// Must stay last: unknown routes become a 404, then every error gets one consistent format.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
