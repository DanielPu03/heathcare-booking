const Joi = require('joi');

const createScheduleSchema = Joi.object({
  doctorId: Joi.number().integer().positive().required().messages({
    'any.required': 'Doctor ID is required',
    'number.base': 'Doctor ID must be a number',
  }),
  clinicId: Joi.number().integer().positive().allow(null).optional().messages({
    'number.base': 'Clinic ID must be a number',
  }),
  date: Joi.date().iso().required().messages({
    'any.required': 'Date is required',
    'date.format': 'Date must be in ISO format',
  }),
  timeType: Joi.string().required().messages({
    'any.required': 'Time type is required',
  }),
  maxNumber: Joi.number().integer().min(1).default(10).messages({
    'number.min': 'Max number must be at least 1',
  }),
});

const bulkCreateScheduleSchema = Joi.object({
  doctorId: Joi.number().integer().positive().required().messages({
    'any.required': 'Doctor ID is required',
    'number.base': 'Doctor ID must be a number',
  }),
  clinicId: Joi.number().integer().positive().allow(null).optional().messages({
    'number.base': 'Clinic ID must be a number',
  }),
  date: Joi.date().iso().required().messages({
    'any.required': 'Date is required',
    'date.format': 'Date must be in ISO format',
  }),
  timeType: Joi.array().items(Joi.string()).min(1).required().messages({
    'any.required': 'Time types are required',
    'array.min': 'At least one time type is required',
  }),
});

const createSchedulesByShiftSchema = Joi.object({
  doctorId: Joi.number().integer().positive().required().messages({
    'any.required': 'Doctor ID is required',
    'number.base': 'Doctor ID must be a number',
  }),
  clinicId: Joi.number().integer().positive().required().messages({
    'any.required': 'Clinic ID is required',
    'number.base': 'Clinic ID must be a number',
  }),
  date: Joi.date().iso().required().messages({
    'any.required': 'Date is required',
    'date.format': 'Date must be in ISO format',
  }),
  slots: Joi.array().items(
    Joi.object({
      timeType: Joi.string().required().messages({
        'any.required': 'Time type is required',
      }),
      maxNumber: Joi.number().integer().min(1).default(10).messages({
        'number.min': 'Max number must be at least 1',
      }),
    })
  ).min(1).required().messages({
    'array.min': 'At least one slot is required',
  }),
});

const updateScheduleSchema = Joi.object({
  clinicId: Joi.number().integer().positive().allow(null).optional().messages({
    'number.base': 'Clinic ID must be a number',
  }),
  maxNumber: Joi.number().integer().min(1).optional().messages({
    'number.min': 'Max number must be at least 1',
  }),
  timeType: Joi.string().optional().messages({
    'string.base': 'Time type must be a string',
  }),
  isLocked: Joi.boolean().optional(),
}).min(1);

module.exports = {
  createScheduleSchema,
  bulkCreateScheduleSchema,
  createSchedulesByShiftSchema,
  updateScheduleSchema,
};
