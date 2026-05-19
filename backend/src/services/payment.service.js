const { Payment, Booking } = require('../models');
const { sequelize } = require('../config/database');
const AppError = require('../utils/AppError');

const getPaymentByBookingId = async (bookingId) => {
  const payment = await Payment.findOne({
    where: { bookingId },
    include: [
      {
        model: Booking,
        as: 'booking',
      },
    ],
  });

  if (!payment) {
    throw new AppError('Payment not found', 404);
  }

  return payment;
};

const getPaymentsByPatient = async (patientId) => {
  const payments = await Payment.findAll({
    where: { patientId },
    include: [
      {
        model: Booking,
        as: 'booking',
      },
    ],
    order: [['createdAt', 'DESC']],
  });
  return payments;
};

const updatePaymentStatus = async (id, paymentStatus, transactionCode = null) => {
  const payment = await Payment.findByPk(id);
  if (!payment) {
    throw new AppError('Payment not found', 404);
  }

  const updateData = { paymentStatus };
  if (transactionCode) {
    updateData.transactionCode = transactionCode;
  }

  if (paymentStatus === 'P_PAID') {
    updateData.paidAt = new Date();
  }

  await payment.update(updateData);
  return payment;
};

const processRefund = async (id) => {
  const payment = await Payment.findByPk(id);
  if (!payment) {
    throw new AppError('Payment not found', 404);
  }

  if (payment.paymentStatus !== 'P_PAID') {
    throw new AppError('Can only refund paid payments', 400);
  }

  if (payment.refundStatus === 'REF_DONE') {
    throw new AppError('Payment already refunded', 400);
  }

  await payment.update({
    refundStatus: 'REF_DONE',
    refundAt: new Date(),
    paymentStatus: 'P_REFUNDED',
  });

  return payment;
};

module.exports = {
  getPaymentByBookingId,
  getPaymentsByPatient,
  updatePaymentStatus,
  processRefund,
};
