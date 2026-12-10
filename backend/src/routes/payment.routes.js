const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.post('/', protect, paymentController.createPayment);
router.get('/booking/:bookingId', protect, paymentController.getPaymentByBookingId);
router.get('/my-payments', protect, paymentController.getMyPayments);
router.get('/admin/all', protect, restrictTo('R1'), paymentController.getAllPayments);
router.get('/admin/statistics', protect, restrictTo('R1'), paymentController.getPaymentStatistics);
router.get('/admin/booking/:bookingCode/history', protect, restrictTo('R1'), paymentController.getPaymentHistoryByBookingCode);
router.patch('/:id/status', protect, restrictTo('R1'), paymentController.updatePaymentStatus);
router.patch('/:id/refund', protect, restrictTo('R1'), paymentController.processRefund);
router.patch('/:id/approve-refund', protect, restrictTo('R1'), paymentController.approveRefund);

// VNPay routes
router.post('/vnpay/create', protect, paymentController.createVNPayPayment);
router.get('/vnpay/return', paymentController.vnpayReturn);
router.post('/vnpay/ipn', paymentController.vnpayIpn);

// Development only: Simulate VNPay return
router.post('/vnpay/simulate', protect, paymentController.simulateVNPayReturn);

module.exports = router;
