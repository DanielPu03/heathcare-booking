const Joi = require('joi');

const createScheduleSchema = Joi.object({
  doctorId: Joi.number().integer().positive().required().messages({
    'any.required': 'Doctor ID is required',
    'number.base': 'Doctor ID must be a number',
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
  date: Joi.date().iso().required().messages({
    'any.required': 'Date is required',
    'date.format': 'Date must be in ISO format',
  }),
  timeType: Joi.array().items(Joi.string()).min(1).required().messages({
    'any.required': 'Time types are required',
    'array.min': 'At least one time type is required',
  }),
});

module.exports = {
  createScheduleSchema,
  bulkCreateScheduleSchema,
};
