const Joi = require('joi');

const createScheduleSchema = Joi.object({
  doctorId: Joi.number().integer().positive().required().messages({
    'any.required': 'Bác sĩ là bắt buộc',
    'number.base': 'Mã bác sĩ phải là số',
    'number.integer': 'Mã bác sĩ phải là số nguyên',
    'number.positive': 'Mã bác sĩ phải lớn hơn 0',
  }),

  date: Joi.date().iso().required().messages({
    'any.required': 'Ngày làm việc là bắt buộc',
    'date.base': 'Ngày làm việc không hợp lệ',
    'date.format': 'Ngày làm việc phải đúng định dạng',
  }),

  timeType: Joi.string().required().messages({
    'any.required': 'Khung giờ làm việc là bắt buộc',
    'string.empty': 'Khung giờ làm việc không được để trống',
  }),

  maxNumber: Joi.number().integer().min(1).default(10).messages({
    'number.base': 'Số lượng bệnh nhân tối đa phải là số',
    'number.integer': 'Số lượng bệnh nhân tối đa phải là số nguyên',
    'number.min': 'Số lượng bệnh nhân tối đa phải lớn hơn 0',
  }),
});

const bulkCreateScheduleSchema = Joi.object({
  doctorId: Joi.number().integer().positive().required().messages({
    'any.required': 'Bác sĩ là bắt buộc',
    'number.base': 'Mã bác sĩ phải là số',
    'number.integer': 'Mã bác sĩ phải là số nguyên',
    'number.positive': 'Mã bác sĩ phải lớn hơn 0',
  }),

  date: Joi.date().iso().required().messages({
    'any.required': 'Ngày làm việc là bắt buộc',
    'date.base': 'Ngày làm việc không hợp lệ',
    'date.format': 'Ngày làm việc phải đúng định dạng',
  }),

  timeType: Joi.array().items(Joi.string()).min(1).required().messages({
    'any.required': 'Danh sách khung giờ là bắt buộc',
    'array.min': 'Phải chọn ít nhất một khung giờ',
  }),
});

module.exports = {
  createScheduleSchema,
  bulkCreateScheduleSchema,
};