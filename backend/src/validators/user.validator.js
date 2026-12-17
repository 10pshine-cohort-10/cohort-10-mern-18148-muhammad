const Joi = require('joi');

const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
});

module.exports = { updateProfileSchema };
