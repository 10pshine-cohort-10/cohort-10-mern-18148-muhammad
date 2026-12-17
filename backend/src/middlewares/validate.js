const { ValidationError } = require('../utils/errors');

/**
 * Validates req[source] against a Joi schema.
 * On success the cleaned value (trimmed, unknown fields removed) replaces the original.
 */
const validate =
  (schema, source = 'body') =>
  (req, _res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
      errors: { wrap: { label: false } },
    });

    if (error) {
      const details = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return next(new ValidationError('Invalid input', details));
    }

    req[source] = value;
    return next();
  };

module.exports = validate;
