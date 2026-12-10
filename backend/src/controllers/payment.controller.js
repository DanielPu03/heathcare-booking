const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const paymentService = require('../services/payment.service');
const vnpayService = require('../services/vnpay.service');
const emailService = require('../services/email.service');
const bookingService = require('../services/booking.service');
const db = require('../models');

const { Payment, Booking, User, Clinic, Allcode, Schedule, sequelize } = db;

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
  const payment = await paymentService.processRefund(id, { user: req.user, ip: req.ip });
  sendResponse(res, 200, true, 'Refund processed successfully', { payment });
});

const approveRefund = catchAsync(async (req, res) => {
  const { id } = req.params;
  const payment = await paymentService.approveRefund(id, { user: req.user, ip: req.ip });
  sendResponse(res, 200, true, 'Refund approved successfully', { payment });
});

// Create/confirm a payment for a booking (used for cash / PM_COD flow)
const createPayment = catchAsync(async (req, res) => {
  const { bookingId, amount, paymentMethod = 'PM_COD' } = req.body;

  const booking = await Booking.findByPk(bookingId);
  if (!booking) {
    return sendResponse(res, 404, false, 'Booking not found');
  }

  let payment = await Payment.findOne({ where: { bookingId } });
  if (payment) {
    await payment.update({
      amount,
      paymentMethod,
      paymentStatus: 'P_PENDING',
      refundStatus: 'REF_NONE',
      transactionCode: null,
    });
  } else {
    payment = await Payment.create({
      bookingId,
      patientId: booking.patientId,
      amount,
      paymentMethod,
      paymentStatus: 'P_PENDING',
      refundStatus: 'REF_NONE',
      transactionCode: null,
    });
  }

  // Email will be sent when payment is actually successful (P_PAID)
  sendResponse(res, 201, true, 'Payment created successfully', { payment, booking });
});

// VNPay endpoints
const createVNPayPayment = catchAsync(async (req, res) => {
  const { bookingId, paymentId, amount } = req.body;

  let orderId;
  let payAmount;

  if (paymentId) {
    const payment = await Payment.findByPk(paymentId);
    if (!payment) {
      return sendResponse(res, 404, false, 'Payment not found');
    }
    if (payment.paymentStatus !== 'P_PENDING' || payment.bookingId !== null) {
      return sendResponse(res, 400, false, 'Payment is not available for VNPay');
    }
    orderId = String(payment.id);
    payAmount = payment.amount;
  } else {
    // Get booking
    const booking = await Booking.findByPk(bookingId);
    if (!booking) {
      return sendResponse(res, 404, false, 'Booking not found');
    }

    // Create or update payment record
    const payment = await Payment.findOne({ where: { bookingId } });
    if (payment) {
      // Update existing payment
      await payment.update({
        amount,
        paymentMethod: 'PM_VNPAY',
        paymentStatus: 'P_PENDING',
        transactionCode: null,
      });
    } else {
      // Create new payment
      await Payment.create({
        bookingId,
        patientId: booking.patientId,
        amount,
        paymentMethod: 'PM_VNPAY',
        paymentStatus: 'P_PENDING',
        refundStatus: 'REF_NONE',
        transactionCode: null,
      });
    }
    orderId = booking.bookingCode;
    payAmount = amount;
  }

  // Create VNPay payment URL
  const ipAddr =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket?.remoteAddress ||
    req.connection?.remoteAddress ||
    '127.0.0.1';
  const orderInfo = `Thanh toan dat kham ${orderId}`;
  const paymentUrl = vnpayService.createPaymentUrl(payAmount, orderId, orderInfo, ipAddr);

  sendResponse(res, 200, true, 'VNPay payment URL created successfully', { paymentUrl });
});

const vnpayReturn = catchAsync(async (req, res) => {
  const vnp_Params = req.query;
  console.log('[vnpayReturn] Received params:', JSON.stringify(vnp_Params));
  const isValid = vnpayService.verifyReturn(vnp_Params);
  console.log('[vnpayReturn] Signature valid:', isValid);

  if (!isValid) {
    return res.redirect(`${process.env.CLIENT_URL}/booking/failed?message=Invalid signature`);
  }

  const responseCode = vnp_Params.vnp_ResponseCode;
  const orderId = vnp_Params.vnp_TxnRef;
  const transactionCode = vnp_Params.vnp_TransactionNo;
  console.log('[vnpayReturn] responseCode:', responseCode, 'orderId:', orderId, 'transactionCode:', transactionCode);

  // Try Payment pending first (general booking VNPay, orderId = payment.id)
  if (/^\d+$/.test(orderId)) {
    const payment = await Payment.findByPk(Number(orderId));
    if (payment) {
      if (payment.paymentStatus === 'P_PAID') {
        const booking = await Booking.findByPk(payment.bookingId);
        if (!booking && payment.metadata) {
          try {
            const metadata = JSON.parse(payment.metadata);
            const relatedBooking = await Booking.findByPk(metadata.bookingId);
            return res.redirect(`${process.env.CLIENT_URL}/booking/success?bookingId=${relatedBooking?.id || ''}`);
          } catch (err) {
            return res.redirect(`${process.env.CLIENT_URL}/booking/success`);
          }
        }
        return res.redirect(`${process.env.CLIENT_URL}/booking/success?bookingId=${booking?.id || ''}`);
      }

      if (payment.paymentStatus === 'P_FAILED') {
        return res.redirect(`${process.env.CLIENT_URL}/booking/failed?message=Payment failed`);
      }

      if (responseCode === '00') {
        // Check if this is a reschedule price difference payment
        let metadata = {};
        try {
          metadata = JSON.parse(payment.metadata || '{}');
        } catch (err) {
          metadata = {};
        }

        if (metadata.type === 'RESCHEDULE_PRICE_DIFF_PAYMENT') {
          await payment.update({
            paymentStatus: 'P_PAID',
            transactionCode,
            paidAt: new Date(),
          });
          return res.redirect(`${process.env.CLIENT_URL}/booking/success?reschedulePayment=success&bookingId=${metadata.bookingId || ''}`);
        }

        // Payment successful - create the booking and confirm payment
        const t = await sequelize.transaction();
        try {
          const { booking } = await bookingService.createBookingFromPayment(
            payment,
            t,
            transactionCode
          );
          await t.commit();
          return res.redirect(`${process.env.CLIENT_URL}/booking/success?bookingId=${booking.id}`);
        } catch (error) {
          await t.rollback();
          console.error('[vnpayReturn] Error creating booking from payment:', error);
          return res.redirect(`${process.env.CLIENT_URL}/booking/failed?message=Booking creation failed`);
        }
      }

      // Payment failed/cancelled on client side
      if (payment.bookingId === null && payment.metadata) {
        try {
          const metadata = JSON.parse(payment.metadata);
          if (metadata.type !== 'RESCHEDULE_PRICE_DIFF_PAYMENT') {
            const schedule = await Schedule.findOne({
              where: {
                doctorId: metadata.doctorId,
                clinicId: metadata.clinicId,
                date: metadata.date,
                timeType: metadata.timeType,
              },
            });
            if (schedule) {
              await bookingService.releaseSchedule(schedule);
            }
          }
        } catch (err) {
          console.error('[vnpayReturn] Error releasing schedule for failed payment:', err);
        }
      }
      await payment.update({ paymentStatus: 'P_FAILED' });

      const message = vnpayService.getResponseCodeMeaning(responseCode);
      return res.redirect(`${process.env.CLIENT_URL}/booking/failed?message=${encodeURIComponent(message)}`);
    }
  }

  // Existing fallback: find booking by booking code
  const booking = await Booking.findOne({
    where: { bookingCode: orderId },
    include: [
      { model: User, as: 'patient' },
      { model: User, as: 'doctor' },
    ],
  });
  if (!booking) {
    console.error('[vnpayReturn] Booking not found for orderId:', orderId);
    return res.redirect(`${process.env.CLIENT_URL}/booking/failed?message=Booking not found`);
  }

  // Update payment status
  let wasPaid = false;
  const payment = await Payment.findOne({ where: { bookingId: booking.id } });
  if (payment) {
    const isSuccess = responseCode === '00';
    wasPaid = payment.paymentStatus === 'P_PAID';
    console.log('[vnpayReturn] Updating payment', payment.id, 'to', isSuccess ? 'P_PAID' : 'P_FAILED');
    await payment.update({
      paymentStatus: isSuccess ? 'P_PAID' : 'P_FAILED',
      transactionCode,
      paidAt: isSuccess ? new Date() : null,
    });
  } else {
    console.error('[vnpayReturn] Payment not found for bookingId:', booking.id);
  }

  // Update booking status
  if (responseCode === '00') {
    // Payment successful - confirm booking
    await booking.update({ statusId: 'S2' });

    // Send booking confirmation email after payment (only if not already sent)
    if (!wasPaid) {
      try {
        const clinic = await Clinic.findByPk(booking.clinicId);
        const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

        const emailRecipient = booking.patientEmail || booking.patient?.email;
        const patientName = booking.patientName || `${booking.patient?.firstName || ''} ${booking.patient?.lastName || ''}`.trim();
        const patientPhone = booking.patientPhone || booking.patient?.phoneNumber || 'Chưa cập nhật';

        if (emailRecipient && payment) {
          await emailService.sendBookingConfirmation({
            patientEmail: emailRecipient,
            patientName,
            patientPhone,
            doctorName: `${booking.doctor?.firstName || ''} ${booking.doctor?.lastName || ''}`.trim(),
            date: booking.date,
            time: timeAllcode?.valueVi || booking.timeType,
            token: booking.token,
            bookingCode: booking.bookingCode,
            clinicName: clinic?.name || 'Healthcare Clinic',
            isConfirmation: false,
            paymentMethod: 'VNPay',
            paymentStatus: 'Đã thanh toán',
            amount: payment.amount ? payment.amount.toLocaleString('vi-VN') + ' VNĐ' : '0 VNĐ',
          });
        }
      } catch (emailError) {
        console.error('Error sending VNPay payment success booking confirmation email:', emailError);
      }
    }
  } else {
    // Payment failed - cancel booking and release the schedule slot
    await booking.update({ statusId: 'S4' });

    const schedule = await Schedule.findOne({
      where: {
        doctorId: booking.doctorId,
        clinicId: booking.clinicId,
        date: booking.date,
        timeType: booking.timeType,
      },
    });

    if (schedule && schedule.currentNumber > 0) {
      await schedule.decrement('currentNumber');
      await schedule.reload();
      if (schedule.currentNumber < schedule.maxNumber && schedule.status !== 'AVAILABLE') {
        await schedule.update({ status: 'AVAILABLE' });
      }
    }
  }

  // Redirect to frontend
  if (responseCode === '00') {
    res.redirect(`${process.env.CLIENT_URL}/booking/success?bookingId=${booking.id}`);
  } else {
    const message = vnpayService.getResponseCodeMeaning(responseCode);
    res.redirect(`${process.env.CLIENT_URL}/booking/failed?message=${encodeURIComponent(message)}`);
  }
});

const vnpayIpn = catchAsync(async (req, res) => {
  const vnp_Params = req.body;
  console.log('[vnpayIpn] Received params:', JSON.stringify(vnp_Params));
  const result = vnpayService.processIpn(vnp_Params);
  console.log('[vnpayIpn] processIpn result:', result);

  if (result.RspCode === '00') {
    const orderId = result.orderId;
    const responseCode = vnp_Params.vnp_ResponseCode;
    const transactionStatus = vnp_Params.vnp_TransactionStatus;
    const transactionCode = vnp_Params.vnp_TransactionNo;

    const isSuccess = responseCode === '00' && transactionStatus === '00';

    // Try Payment pending first (general booking VNPay, orderId = payment.id)
    if (/^\d+$/.test(orderId)) {
      const payment = await Payment.findByPk(Number(orderId));
      if (payment && payment.bookingId === null) {
        if (isSuccess) {
          if (payment.paymentStatus === 'P_PAID') {
            return res.json(result);
          }

          const t = await sequelize.transaction();
          try {
            await bookingService.createBookingFromPayment(payment, t, transactionCode);
            await t.commit();
            return res.json(result);
          } catch (error) {
            await t.rollback();
            console.error('[vnpayIpn] Error creating booking from payment:', error);
            return res.json({ RspCode: '99', Message: 'Processing failed' });
          }
        } else {
          try {
            const data = payment.metadata ? JSON.parse(payment.metadata) : {};
            const schedule = await Schedule.findOne({
              where: {
                doctorId: data.doctorId,
                clinicId: data.clinicId,
                date: data.date,
                timeType: data.timeType,
              },
            });
            if (schedule) {
              await bookingService.releaseSchedule(schedule);
            }
            await payment.update({ paymentStatus: 'P_FAILED' });
          } catch (err) {
            console.error('[vnpayIpn] Error releasing schedule for failed payment:', err);
          }

          return res.json(result);
        }
      }
    }

    // Existing fallback: find booking by booking code
    const booking = await Booking.findOne({
      where: { bookingCode: orderId },
      include: [
        { model: User, as: 'patient' },
        { model: User, as: 'doctor' },
      ],
    });
    if (booking) {
      const payment = await Payment.findOne({ where: { bookingId: booking.id } });
      if (payment) {
        const wasPaid = payment.paymentStatus === 'P_PAID';
        await payment.update({
          paymentStatus: isSuccess ? 'P_PAID' : 'P_FAILED',
          transactionCode,
          paidAt: isSuccess ? new Date() : null,
        });

        if (isSuccess && !wasPaid) {
          try {
            const clinic = await Clinic.findByPk(booking.clinicId);
            const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

            const emailRecipient = booking.patientEmail || booking.patient?.email;
            const patientName = booking.patientName || `${booking.patient?.firstName || ''} ${booking.patient?.lastName || ''}`.trim();
            const patientPhone = booking.patientPhone || booking.patient?.phoneNumber || 'Chưa cập nhật';

            if (emailRecipient) {
              await emailService.sendBookingConfirmation({
                patientEmail: emailRecipient,
                patientName,
                patientPhone,
                doctorName: `${booking.doctor?.firstName || ''} ${booking.doctor?.lastName || ''}`.trim(),
                date: booking.date,
                time: timeAllcode?.valueVi || booking.timeType,
                token: booking.token,
                bookingCode: booking.bookingCode,
                clinicName: clinic?.name || 'Healthcare Clinic',
                isConfirmation: false,
                paymentMethod: 'VNPay',
                paymentStatus: 'Đã thanh toán',
                amount: payment.amount ? payment.amount.toLocaleString('vi-VN') + ' VNĐ' : '0 VNĐ',
              });
            }
          } catch (emailError) {
            console.error('Error sending VNPay IPN payment success booking confirmation email:', emailError);
          }
        }
      }

      // Update booking status
      if (isSuccess) {
        // Payment successful - confirm booking
        await booking.update({ statusId: 'S2' });
      } else {
        // Payment failed - cancel booking and release the schedule slot
        await booking.update({ statusId: 'S4' });

        const schedule = await Schedule.findOne({
          where: {
            doctorId: booking.doctorId,
            clinicId: booking.clinicId,
            date: booking.date,
            timeType: booking.timeType,
          },
        });

        if (schedule && schedule.currentNumber > 0) {
          await schedule.decrement('currentNumber');
          await schedule.reload();
          if (schedule.currentNumber < schedule.maxNumber && schedule.status !== 'AVAILABLE') {
            await schedule.update({ status: 'AVAILABLE' });
          }
        }
      }
    }
  }

  res.json(result);
});

// Development only: Simulate VNPay return for testing
const simulateVNPayReturn = catchAsync(async (req, res) => {
  const { bookingId, success = true } = req.body;

  if (!bookingId) {
    return sendResponse(res, 400, false, 'Booking ID is required');
  }

  const booking = await Booking.findByPk(bookingId);
  if (!booking) {
    return sendResponse(res, 404, false, 'Booking not found');
  }

  const payment = await Payment.findOne({ where: { bookingId } });
  if (!payment) {
    return sendResponse(res, 404, false, 'Payment not found');
  }

  // Simulate VNPay response
  if (success) {
    await payment.update({
      paymentStatus: 'P_PAID',
      transactionCode: 'SIM_' + Date.now(),
      paidAt: new Date(),
    });
    await booking.update({ statusId: 'S1' }); 
  } else {
    await payment.update({
      paymentStatus: 'P_FAILED',
    });
    await booking.update({ statusId: 'S4' });
  }

  sendResponse(res, 200, true, 'VNPay return simulated successfully', { booking, payment });
});

const getAllPayments = catchAsync(async (req, res) => {
  const { paymentStatus, refundStatus, paymentMethod, date, bookingCode, startDate, endDate } = req.query;
  const payments = await paymentService.getAllPayments({ paymentStatus, refundStatus, paymentMethod, date, bookingCode, startDate, endDate });
  sendResponse(res, 200, true, 'Payments retrieved successfully', { payments });
});

const getPaymentStatistics = catchAsync(async (req, res) => {
  const statistics = await paymentService.getPaymentStatistics();
  sendResponse(res, 200, true, 'Payment statistics retrieved successfully', statistics);
});

const getPaymentHistoryByBookingCode = catchAsync(async (req, res) => {
  const { bookingCode } = req.params;
  const history = await paymentService.getPaymentHistoryByBookingCode(bookingCode);
  sendResponse(res, 200, true, 'Payment history retrieved successfully', history);
});

module.exports = {
  getPaymentByBookingId,
  getMyPayments,
  updatePaymentStatus,
  processRefund,
  approveRefund,
  createPayment,
  createVNPayPayment,
  vnpayReturn,
  vnpayIpn,
  simulateVNPayReturn,
  getAllPayments,
  getPaymentStatistics,
  getPaymentHistoryByBookingCode,
};
