const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const config = require('./config');
const requestLogger = require('./middlewares/requestLogger');
const routes = require('./routes');

const app = express();

app.use(requestLogger);
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use('/api', routes);

module.exports = app;
