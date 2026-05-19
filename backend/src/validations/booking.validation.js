const Joi = require('joi');

const createBookingSchema = Joi.object({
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
  reason: Joi.string().allow('', null),
});

const updateBookingSchema = Joi.object({
  statusId: Joi.string().required().messages({
    'any.required': 'Status ID is required',
  }),
});

module.exports = {
  createBookingSchema,
  updateBookingSchema,
};
