const { NotFoundError } = require('../utils/errors');

const notFound = (req, _res, next) => {
  const path = req.originalUrl.split('?')[0];
  next(new NotFoundError(`Route ${req.method} ${path} not found`));
};

module.exports = notFound;
