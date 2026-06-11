const Joi = require('joi');

const createClinicSchema = Joi.object({
  name: Joi.string().min(2).max(255).required().messages({
    'string.min': 'Tên phòng khám phải có ít nhất 2 ký tự',
    'string.max': 'Tên phòng khám không được vượt quá 255 ký tự',
    'any.required': 'Tên phòng khám là bắt buộc',
    'string.empty': 'Tên phòng khám không được để trống',
  }),
  address: Joi.string().allow('', null),
  description: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
});

const updateClinicSchema = Joi.object({
  name: Joi.string().min(2).max(255).messages({
    'string.min': 'Tên phòng khám phải có ít nhất 2 ký tự',
    'string.max': 'Tên phòng khám không được vượt quá 255 ký tự',
    'string.empty': 'Tên phòng khám không được để trống',
  }),
  address: Joi.string().allow('', null),
  description: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
});

module.exports = {
  createClinicSchema,
  updateClinicSchema,
};