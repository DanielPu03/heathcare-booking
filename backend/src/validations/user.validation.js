const Joi = require('joi');

const updateUserSchema = Joi.object({
  firstName: Joi.string().min(2).max(100).messages({
    'string.min': 'Tên phải có ít nhất 2 ký tự',
    'string.max': 'Tên không được vượt quá 100 ký tự',
  }),

  lastName: Joi.string().min(2).max(100).messages({
    'string.min': 'Họ phải có ít nhất 2 ký tự',
    'string.max': 'Họ không được vượt quá 100 ký tự',
  }),

  address: Joi.string().allow('', null),

  phoneNumber: Joi.string()
    .pattern(/^[0-9]{10,11}$/)
    .allow('', null)
    .messages({
      'string.pattern.base': 'Số điện thoại phải gồm 10 hoặc 11 chữ số',
    }),
  gender: Joi.string().allow('', null),
  positionId: Joi.string().allow('', null),
  image: Joi.string().allow('', null),
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'any.required': 'Mật khẩu hiện tại là bắt buộc',
    'string.empty': 'Mật khẩu hiện tại không được để trống',
  }),

  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'Mật khẩu mới phải có ít nhất 6 ký tự',
    'any.required': 'Mật khẩu mới là bắt buộc',
    'string.empty': 'Mật khẩu mới không được để trống',
  }),
});

module.exports = {
  updateUserSchema,
  changePasswordSchema,
};