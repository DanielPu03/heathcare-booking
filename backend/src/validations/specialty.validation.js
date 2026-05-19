const Joi = require('joi');

const createSpecialtySchema = Joi.object({
  name: Joi.string().min(2).max(255).required().messages({
    'string.min': 'Specialty name must be at least 2 characters',
    'string.max': 'Specialty name must not exceed 255 characters',
    'any.required': 'Specialty name is required',
  }),
  description: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
});

const updateSpecialtySchema = Joi.object({
  name: Joi.string().min(2).max(255),
  description: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
});

module.exports = {
  createSpecialtySchema,
  updateSpecialtySchema,
};
