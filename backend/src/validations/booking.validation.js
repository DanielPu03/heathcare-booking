const Joi = require('joi');

const createBookingSchema = Joi.object({
  doctorId: Joi.number().integer().positive().required().messages({
    'any.required': 'Bác sĩ là bắt buộc',
    'number.base': 'Mã bác sĩ phải là số',
    'number.integer': 'Mã bác sĩ phải là số nguyên',
    'number.positive': 'Mã bác sĩ phải lớn hơn 0',
  }),

  date: Joi.date().iso().required().messages({
    'any.required': 'Ngày khám là bắt buộc',
    'date.base': 'Ngày khám không hợp lệ',
    'date.format': 'Ngày khám phải đúng định dạng',
  }),

  timeType: Joi.string().required().messages({
    'any.required': 'Khung giờ khám là bắt buộc',
    'string.empty': 'Khung giờ khám không được để trống',
  }),

  reason: Joi.string().allow('', null),
});

const updateBookingSchema = Joi.object({
  statusId: Joi.string().required().messages({
    'any.required': 'Trạng thái lịch hẹn là bắt buộc',
    'string.empty': 'Trạng thái lịch hẹn không được để trống',
  }),
});

module.exports = {
  createBookingSchema,
  updateBookingSchema,
};