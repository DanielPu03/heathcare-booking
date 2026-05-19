const Joi = require('joi');

const createClinicSchema = Joi.object({
  name: Joi.string().min(2).max(255).required().messages({
    'string.min': 'Clinic name must be at least 2 characters',
    'string.max': 'Clinic name must not exceed 255 characters',
    'any.required': 'Clinic name is required',
  }),
  address: Joi.string().allow('', null),
  description: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
});

const updateClinicSchema = Joi.object({
  name: Joi.string().min(2).max(255),
  address: Joi.string().allow('', null),
  description: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
});

module.exports = {
  createClinicSchema,
  updateClinicSchema,
};
