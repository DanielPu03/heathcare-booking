const Joi = require('joi');

const updateUserSchema = Joi.object({
  firstName: Joi.string().min(2).max(100),
  lastName: Joi.string().min(2).max(100),
  address: Joi.string().allow('', null),
  phoneNumber: Joi.string().pattern(/^[0-9]{10,11}$/).allow('', null).messages({
    'string.pattern.base': 'Phone number must be 10-11 digits',
  }),
  gender: Joi.string().allow('', null),
  positionId: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
  status: Joi.string().valid('ACTIVE', 'ON_LEAVE', 'BANNED'),
  specialtyId: Joi.number().allow(null),
  clinicId: Joi.number().allow(null),
  priceId: Joi.string().allow('', null),
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'any.required': 'Current password is required',
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'New password must be at least 6 characters',
    'any.required': 'New password is required',
  }),
});

module.exports = {
  updateUserSchema,
  changePasswordSchema,
};
