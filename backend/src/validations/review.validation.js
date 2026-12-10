const Joi = require('joi');

const createReviewSchema = Joi.object({
  doctorId: Joi.number().integer().required().messages({
    'number.base': 'Doctor ID must be a number',
    'any.required': 'Doctor ID is required',
  }),
  bookingId: Joi.number().integer().required().messages({
    'number.base': 'Booking ID must be a number',
    'any.required': 'Booking ID is required',
  }),
  comment: Joi.string().max(200).allow('', null),
});

const updateReviewSchema = Joi.object({
  comment: Joi.string().max(200).allow('', null),
  status: Joi.string().valid('PENDING', 'APPROVED', 'REJECTED'),
});

module.exports = {
  createReviewSchema,
  updateReviewSchema,
};
