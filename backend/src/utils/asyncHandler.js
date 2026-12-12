// Express 4 does not catch rejected promises, so forward them to next().
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve()
    .then(() => fn(req, res, next))
    .catch(next);

module.exports = asyncHandler;
