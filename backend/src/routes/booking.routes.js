const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const { createBookingSchema, updateBookingSchema } = require('../validations/booking.validation');
const validate = require('../middlewares/validation');

router.post('/', protect, validate(createBookingSchema), bookingController.createBooking);
router.get('/my-bookings', protect, bookingController.getMyBookings);
router.get('/doctor-bookings', protect, restrictTo('R2'), bookingController.getDoctorBookings);
router.get('/:id', protect, bookingController.getBookingById);
router.patch('/:id/status', protect, restrictTo('R1', 'R2'), validate(updateBookingSchema), bookingController.updateBookingStatus);
router.patch('/:id/cancel', protect, bookingController.cancelBooking);

module.exports = router;
