const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const paymentService = require('../services/payment.service');

const getPaymentByBookingId = catchAsync(async (req, res) => {
  const { bookingId } = req.params;
  const payment = await paymentService.getPaymentByBookingId(bookingId);
  sendResponse(res, 200, true, 'Payment retrieved successfully', { payment });
});

const getMyPayments = catchAsync(async (req, res) => {
  const payments = await paymentService.getPaymentsByPatient(req.user.id);
  sendResponse(res, 200, true, 'Payments retrieved successfully', { payments });
});

const updatePaymentStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { paymentStatus, transactionCode } = req.body;
  const payment = await paymentService.updatePaymentStatus(id, paymentStatus, transactionCode);
  sendResponse(res, 200, true, 'Payment status updated successfully', { payment });
});

const processRefund = catchAsync(async (req, res) => {
  const { id } = req.params;
  const payment = await paymentService.processRefund(id);
  sendResponse(res, 200, true, 'Refund processed successfully', { payment });
});

module.exports = {
  getPaymentByBookingId,
  getMyPayments,
  updatePaymentStatus,
  processRefund,
};
