const Joi = require('joi');

const createBookingSchema = Joi.object({
  scheduleId: Joi.number().integer().positive(),
  doctorId: Joi.number().integer().positive(),
  clinicId: Joi.number().integer().positive().allow(null),
  date: Joi.date().iso(),
  timeType: Joi.string(),
  reason: Joi.string().allow('', null),
  patientName: Joi.string().allow('', null),
  patientEmail: Joi.string().email().allow('', null),
  patientPhone: Joi.string().pattern(/^[0-9]{10,11}$/).allow('', null).messages({
    'string.pattern.base': 'Phone number must be 10-11 digits',
  }),
  patientDOB: Joi.date().iso().allow('', null),
  patientGender: Joi.string().valid('M', 'F', 'O').allow('', null),
  patientRelationship: Joi.string().allow('', null),
  files: Joi.array().items(Joi.string().allow('', null)).allow(null),
  paymentMethod: Joi.string().valid('PM_COD', 'PM_VNPAY').allow('', null),
})
  .or('scheduleId', 'doctorId')
  .and('doctorId', 'date', 'timeType')
  .messages({
    'object.missing': 'Either scheduleId or doctorId with date and timeType is required',
    'object.and': 'doctorId, date, and timeType are required together',
  });

const updateBookingSchema = Joi.object({
  statusId: Joi.string().required().messages({
    'any.required': 'Status ID is required',
  }),
});

const rescheduleDoctorSchema = Joi.object({
  newDoctorId: Joi.number().integer().positive().required().messages({
    'any.required': 'New doctor ID is required',
  }),
  newDate: Joi.date().iso().required().messages({
    'any.required': 'New date is required',
  }),
  newTimeType: Joi.string().required().messages({
    'any.required': 'New time type is required',
  }),
  reason: Joi.string().allow('', null),
});

const requestRescheduleSchema = Joi.object({
  newDoctorId: Joi.number().integer().positive().required().messages({
    'any.required': 'New doctor ID is required',
  }),
  newDate: Joi.date().iso().required().messages({
    'any.required': 'New date is required',
  }),
  newTimeType: Joi.string().required().messages({
    'any.required': 'New time type is required',
  }),
  reason: Joi.string().allow('', null),
  paymentMethod: Joi.string().valid('PM_COD', 'PM_VNPAY').default('PM_COD'),
});

const rescheduleActionSchema = Joi.object({
  reason: Joi.string().allow('', null),
});

module.exports = {
  createBookingSchema,
  updateBookingSchema,
  rescheduleDoctorSchema,
  requestRescheduleSchema,
  rescheduleActionSchema,
};
