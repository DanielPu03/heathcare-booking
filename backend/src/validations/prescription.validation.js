const Joi = require('joi');

const createPrescriptionSchema = Joi.object({
  historyId: Joi.number().integer().required().messages({
    'number.base': 'History ID must be a number',
    'any.required': 'History ID is required',
  }),
  doctorId: Joi.number().integer().required().messages({
    'number.base': 'Doctor ID must be a number',
    'any.required': 'Doctor ID is required',
  }),
  patientId: Joi.number().integer().required().messages({
    'number.base': 'Patient ID must be a number',
    'any.required': 'Patient ID is required',
  }),
  medications: Joi.array().items(Joi.object()).required().messages({
    'array.base': 'Medications must be an array',
    'any.required': 'Medications is required',
  }),
  notes: Joi.string().allow('', null),
  status: Joi.string().valid('ACTIVE', 'COMPLETED', 'CANCELLED').default('ACTIVE'),
});

const updatePrescriptionSchema = Joi.object({
  medications: Joi.array().items(Joi.object()),
  notes: Joi.string().allow('', null),
  status: Joi.string().valid('ACTIVE', 'COMPLETED', 'CANCELLED'),
});

module.exports = {
  createPrescriptionSchema,
  updatePrescriptionSchema,
};
