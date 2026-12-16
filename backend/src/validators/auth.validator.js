const Joi = require('joi');

const email = Joi.string()
  .trim()
  .lowercase()
  .max(255)
  .email({ tlds: { allow: false } })
  .required()
  .messages({
    'string.email': 'Email is invalid',
    'string.empty': 'Email is required',
    'any.required': 'Email is required',
  });

// bcrypt only uses the first 72 bytes, so longer passwords are rejected upfront.
const password = Joi.string()
  .min(8)
  .max(72)
  .pattern(/[A-Za-z]/, 'letter')
  .pattern(/\d/, 'number')
  .required()
  .messages({
    'string.min': 'Password must be at least 8 characters',
    'string.max': 'Password must be at most 72 characters',
    'string.pattern.name': 'Password must contain at least one letter and one number',
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  });

const signupSchema = Joi.object({
  name: Joi.string().trim().min(2).max(50).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name must be at most 50 characters',
    'string.empty': 'Name is required',
    'any.required': 'Name is required',
  }),
  email,
  password,
});

// Login only checks that a password is provided and within bcrypt's limit.
const loginSchema = Joi.object({
  email,
  password: Joi.string().max(72).required().messages({
    'string.empty': 'Password is required',
    'any.required': 'Password is required',
  }),
});

module.exports = { signupSchema, loginSchema };
