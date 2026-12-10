const express = require('express');
const router = express.Router();
const receptionController = require('../controllers/reception.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect, restrictTo('R4'));

router.get('/clinics', receptionController.getClinics);
router.get('/clinics/:id', receptionController.getClinicById);
router.get('/doctors', receptionController.getDoctors);
router.get('/dashboard', receptionController.getDashboard);
router.get('/schedules', receptionController.getSchedules);
router.get('/bookings', receptionController.getBookings);
router.get('/bookings/:id', receptionController.getBookingById);
router.post('/bookings/:id/confirm-cash-payment', receptionController.confirmCashPayment);
router.post('/bookings/:id/request-refund', receptionController.requestRefund);
router.post('/bookings/:id/confirm-cash-refund', receptionController.confirmCashRefund);
router.get('/specialties', receptionController.getSpecialties);
router.get('/shift-times', receptionController.getShiftTimes);

module.exports = router;