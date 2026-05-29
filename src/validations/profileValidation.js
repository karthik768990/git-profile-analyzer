const Joi = require('joi');

// GitHub username rule: Alphanumeric or single hyphens, no consecutive/trailing/leading hyphens, max 39 chars.
const usernameSchema = Joi.string()
  .max(39)
  .regex(/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i)
  .required()
  .messages({
    'string.pattern.base': 'Username must be a valid GitHub username (alphanumeric and single hyphens, starting and ending with alphanumeric characters).',
    'string.max': 'Username must be 39 characters or less.',
    'any.required': 'Username is required.'
  });

const analyzeSchema = Joi.object({
  username: usernameSchema
});

const getProfilesSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string().valid('username', 'name', 'public_repos', 'followers', 'created_at', 'updated_at').default('updated_at'),
  order: Joi.string().valid('ASC', 'DESC').default('DESC')
});

const searchSchema = Joi.object({
  q: Joi.string().min(1).required().messages({
    'any.required': 'Search query parameter (q) is required.',
    'string.min': 'Search query parameter (q) cannot be empty.'
  })
});

module.exports = {
  analyzeSchema,
  getProfilesSchema,
  searchSchema
};
