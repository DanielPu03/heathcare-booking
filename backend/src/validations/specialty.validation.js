const Joi = require('joi');

const createSpecialtySchema = Joi.object({
  name: Joi.string().min(2).max(255).required().messages({
    'string.min': 'Tên chuyên khoa phải có ít nhất 2 ký tự',
    'string.max': 'Tên chuyên khoa không được vượt quá 255 ký tự',
    'any.required': 'Tên chuyên khoa là bắt buộc',
    'string.empty': 'Tên chuyên khoa không được để trống',
  }),
  description: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
});

const updateSpecialtySchema = Joi.object({
  name: Joi.string().min(2).max(255).messages({
    'string.min': 'Tên chuyên khoa phải có ít nhất 2 ký tự',
    'string.max': 'Tên chuyên khoa không được vượt quá 255 ký tự',
    'string.empty': 'Tên chuyên khoa không được để trống',
  }),
  description: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
});

module.exports = {
  createSpecialtySchema,
  updateSpecialtySchema,
};