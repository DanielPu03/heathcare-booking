const Joi = require('joi');

const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không đúng định dạng',
    'any.required': 'Email là bắt buộc',
    'string.empty': 'Email không được để trống',
  }),

  password: Joi.string().min(6).required().messages({
    'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
    'any.required': 'Mật khẩu là bắt buộc',
    'string.empty': 'Mật khẩu không được để trống',
  }),

  firstName: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Tên phải có ít nhất 2 ký tự',
    'string.max': 'Tên không được vượt quá 100 ký tự',
    'any.required': 'Tên là bắt buộc',
    'string.empty': 'Tên không được để trống',
  }),

  lastName: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Họ phải có ít nhất 2 ký tự',
    'string.max': 'Họ không được vượt quá 100 ký tự',
    'any.required': 'Họ là bắt buộc',
    'string.empty': 'Họ không được để trống',
  }),

  address: Joi.string().allow('', null),

  phoneNumber: Joi.string()
    .pattern(/^[0-9]{10,11}$/)
    .allow('', null)
    .messages({
      'string.pattern.base': 'Số điện thoại phải gồm 10 hoặc 11 chữ số',
    }),

  gender: Joi.string().allow('', null),

  roleId: Joi.string().required().messages({
    'any.required': 'Vai trò là bắt buộc',
    'string.empty': 'Vai trò không được để trống',
  }),

  positionId: Joi.string().allow('', null),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email không đúng định dạng',
    'any.required': 'Email là bắt buộc',
    'string.empty': 'Email không được để trống',
  }),

  password: Joi.string().required().messages({
    'any.required': 'Mật khẩu là bắt buộc',
    'string.empty': 'Mật khẩu không được để trống',
  }),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required().messages({
    'any.required': 'Refresh Token là bắt buộc',
    'string.empty': 'Refresh Token không được để trống',
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
};