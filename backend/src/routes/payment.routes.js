const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.get('/booking/:bookingId', protect, paymentController.getPaymentByBookingId);
router.get('/my-payments', protect, paymentController.getMyPayments);
router.patch('/:id/status', protect, restrictTo('R1'), paymentController.updatePaymentStatus);
router.patch('/:id/refund', protect, restrictTo('R1'), paymentController.processRefund);

module.exports = router;
