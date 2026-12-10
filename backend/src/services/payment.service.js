const { Payment, Booking, User, Clinic, Specialty, Allcode, Schedule, BookingReschedule } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const emailService = require('./email.service');
const vnpayService = require('./vnpay.service');

const sendDoctorBookingNotification = async (booking) => {
  try {
    const doctor = booking.doctor || (await User.findByPk(booking.doctorId));
    const patient = booking.patient || (await User.findByPk(booking.patientId));
    const clinic = await Clinic.findByPk(booking.clinicId);
    const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

    if (doctor?.email) {
      await emailService.sendDoctorNewBookingEmail({
        doctorEmail: doctor.email,
        doctorName: `${doctor.firstName} ${doctor.lastName}`,
        patientName: booking.patientName || `${patient?.firstName || ''} ${patient?.lastName || ''}`.trim(),
        patientPhone: booking.patientPhone || patient?.phoneNumber || 'Chưa cập nhật',
        date: booking.date,
        time: timeAllcode?.valueVi || booking.timeType,
        bookingCode: booking.bookingCode,
        clinicName: clinic?.name || 'Healthcare Clinic',
      });
    }
  } catch (emailError) {
    console.error('Error sending doctor booking notification:', emailError);
  }
};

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
        include: [
          {
            model: User,
            as: 'doctor',
            include: [{ model: Specialty, as: 'specialties' }],
          },
          { model: Clinic, as: 'clinic' },
        ],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  // For reschedule price-difference payments the bookingId is null, but the
  // related bookingId is stored in metadata. Attach that booking so the UI can
  // show doctor/clinic details.
  for (const payment of payments) {
    if (payment.booking) continue;

    let metadata = {};
    try {
      metadata = JSON.parse(payment.metadata || '{}');
    } catch (err) {
      metadata = {};
    }

    if (metadata.bookingId) {
      const relatedBooking = await Booking.findByPk(metadata.bookingId, {
        include: [
          {
            model: User,
            as: 'doctor',
            include: [{ model: Specialty, as: 'specialties' }],
          },
          { model: Clinic, as: 'clinic' },
        ],
      });
      if (relatedBooking) {
        payment.setDataValue('booking', relatedBooking);
      }
    }
  }

  return payments;
};

const updatePaymentStatus = async (id, paymentStatus, transactionCode = null) => {
  const payment = await Payment.findByPk(id, {
    include: [{ model: Booking, as: 'booking' }],
  });
  if (!payment) {
    throw new AppError('Payment not found', 404);
  }

  const wasPaid = payment.paymentStatus === 'P_PAID';

  const t = await sequelize.transaction();

  try {
    const updateData = { paymentStatus };
    if (transactionCode) {
      updateData.transactionCode = transactionCode;
    }

    if (paymentStatus === 'P_PAID') {
      updateData.paidAt = new Date();
    }

    await payment.update(updateData, { transaction: t });

    // If COD payment fails, cancel the booking and release the schedule slot
    if (
      paymentStatus === 'P_FAILED' &&
      payment.paymentMethod === 'PM_COD' &&
      payment.booking &&
      !['S3', 'S4', 'S6', 'S7'].includes(payment.booking.statusId)
    ) {
      await payment.booking.update({ statusId: 'S4' }, { transaction: t });

      const whereClause = {
        doctorId: payment.booking.doctorId,
        date: payment.booking.date,
        timeType: payment.booking.timeType,
      };
      if (payment.booking.clinicId) {
        whereClause.clinicId = payment.booking.clinicId;
      }

      const schedule = await Schedule.findOne({
        where: whereClause,
        transaction: t,
      });

      if (schedule && schedule.currentNumber > 0) {
        await schedule.decrement('currentNumber', { transaction: t });
        await schedule.reload({ transaction: t });
        if (!schedule.isLocked && schedule.currentNumber < schedule.maxNumber) {
          await schedule.update({ status: 'AVAILABLE' }, { transaction: t });
        }
      }
    }

    await t.commit();

    if (paymentStatus === 'P_PAID' && !wasPaid) {
      const bookingWithUsers = await Booking.findByPk(payment.bookingId, {
        include: [
          { model: User, as: 'patient' },
          { model: User, as: 'doctor' },
        ],
      });
      const timeAllcode = await Allcode.findOne({ where: { keyMap: bookingWithUsers.timeType, type: 'TIME' } });
      const clinic = await Clinic.findByPk(bookingWithUsers.clinicId);

      const emailRecipient = bookingWithUsers.patientEmail || bookingWithUsers.patient?.email;
      const patientName = bookingWithUsers.patientName || `${bookingWithUsers.patient?.firstName || ''} ${bookingWithUsers.patient?.lastName || ''}`.trim();
      const patientPhone = bookingWithUsers.patientPhone || bookingWithUsers.patient?.phoneNumber || 'Chưa cập nhật';
      const paymentMethodLabel = payment.paymentMethod === 'PM_COD'
        ? 'Thanh toán tại phòng khám'
        : payment.paymentMethod === 'PM_VNPAY'
        ? 'VNPay'
        : payment.paymentMethod;

      if (emailRecipient) {
        try {
          await emailService.sendBookingConfirmation({
            patientEmail: emailRecipient,
            patientName,
            patientPhone,
            doctorName: `${bookingWithUsers.doctor?.firstName || ''} ${bookingWithUsers.doctor?.lastName || ''}`.trim(),
            date: bookingWithUsers.date,
            time: timeAllcode?.valueVi || bookingWithUsers.timeType,
            token: bookingWithUsers.token,
            bookingCode: bookingWithUsers.bookingCode,
            clinicName: clinic?.name || 'Healthcare Clinic',
            isConfirmation: false,
            paymentMethod: paymentMethodLabel,
            paymentStatus: 'Đã thanh toán',
            amount: payment.amount ? payment.amount.toLocaleString('vi-VN') + ' VNĐ' : '0 VNĐ',
          });
        } catch (emailError) {
          console.error('Error sending patient payment success booking confirmation email:', emailError);
        }
      }
    }

    return payment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const processRefund = async (id, refundOptions = {}) => {
  const { user, ip } = refundOptions;
  const payment = await Payment.findByPk(id, {
    include: [
      {
        model: Booking,
        as: 'booking',
        include: [
          { model: User, as: 'patient' },
          { model: User, as: 'doctor' },
        ],
      },
    ],
  });
  if (!payment) {
    throw new AppError('Payment not found', 404);
  }

  if (payment.paymentStatus !== 'P_PAID' && payment.paymentStatus !== 'P_REFUND_PENDING') {
    throw new AppError('Can only refund paid or refund-pending payments', 400);
  }

  if (payment.refundStatus === 'REF_DONE') {
    throw new AppError('Payment already refunded', 400);
  }

  const booking = payment.booking;
  const paymentMetadata = JSON.parse(payment.metadata || '{}');
  const isRescheduleDiffRefund = paymentMetadata.type === 'RESCHEDULE_PRICE_DIFF_REFUND';

  // Do not refund if the doctor has already examined the patient (S3)
  if (booking && booking.statusId === 'S3') {
    throw new AppError('Cannot refund an appointment that has already been examined', 400);
  }

  // For VNPay, call VNPay Refund API before updating the database
  if (payment.paymentMethod === 'PM_VNPAY' && !isRescheduleDiffRefund) {
    if (!payment.transactionCode) {
      throw new AppError('Missing VNPay transaction code for refund', 400);
    }
    if (!payment.paidAt) {
      throw new AppError('Payment has not been paid', 400);
    }

    const isSimulated = payment.transactionCode && payment.transactionCode.startsWith('SIM_');
    const bypassVNPayRefund = process.env.VNP_REFUND_BYPASS === 'true' || isSimulated;

    if (!bypassVNPayRefund) {
      const refundResult = await vnpayService.refund({
        amount: parseFloat(payment.amount),
        txnRef: booking ? booking.bookingCode : undefined,
        transactionNo: payment.transactionCode,
        transactionDate: payment.paidAt,
        createBy: user ? (user.email || `admin_${user.id}`) : 'system',
        ipAddr: ip || '0.0.0.0',
        orderInfo: `Hoan tien dat kham ${booking ? booking.bookingCode : payment.id}`,
      });

      const responseCode = refundResult.vnp_ResponseCode;
      if (responseCode !== '00') {
        await payment.update({ refundStatus: 'REF_FAILED' });
        const message =
          refundResult.vnp_Message ||
          vnpayService.getResponseCodeMeaning(responseCode) ||
          responseCode;
        throw new AppError(`VNPay refund failed: ${message}`, 400);
      }
    } else {
      console.log('[processRefund] Bypassing VNPay refund API (sandbox / simulated transaction)');
    }
  }

  const t = await sequelize.transaction();
  try {
    await payment.update(
      {
        refundStatus: 'REF_DONE',
        refundAt: new Date(),
        paymentStatus: 'P_REFUNDED',
      },
      { transaction: t }
    );

    if (booking && !isRescheduleDiffRefund) {
      await booking.update({ statusId: 'S6' }, { transaction: t });

      const scheduleWhere = {
        doctorId: booking.doctorId,
        date: booking.date,
        timeType: booking.timeType,
      };
      if (booking.clinicId) {
        scheduleWhere.clinicId = booking.clinicId;
      }
      const schedule = await Schedule.findOne({ where: scheduleWhere, transaction: t });
      if (schedule && schedule.currentNumber > 0) {
        await schedule.update(
          { currentNumber: schedule.currentNumber - 1 },
          { transaction: t }
        );
      }

      // Hoàn tiền tất cả các payment đã thanh toán của booking này
      const reschedules = await BookingReschedule.findAll({
        where: { bookingId: booking.id },
        attributes: ['id', 'bookingId'],
        transaction: t,
      });

      const relatedPayments = await Payment.findAll({
        where: {
          paymentStatus: 'P_PAID',
          [Op.or]: [{ bookingId: booking.id }, { patientId: booking.patientId }],
          id: { [Op.ne]: payment.id },
        },
        transaction: t,
      });
      for (const p of relatedPayments) {
        try {
          const meta = JSON.parse(p.metadata || '{}');
          const belongsToBooking = p.bookingId === booking.id || (meta.bookingId === booking.id) || (meta.rescheduleId && reschedules.some((rs) => rs.id === meta.rescheduleId && rs.bookingId === booking.id));
          if (belongsToBooking) {
            await p.update(
              {
                paymentStatus: 'P_REFUNDED',
                refundStatus: 'REF_DONE',
                refundAt: new Date(),
              },
              { transaction: t }
            );
          }
        } catch (err) {}
      }
    }

    await t.commit();
  } catch (error) {
    await t.rollback();
    throw error;
  }


  return payment;
};

const getAllPayments = async (options = {}) => {
  const { paymentStatus, refundStatus, paymentMethod, date, year, startDate, endDate, bookingCode } = options;
  const where = {};

  if (paymentStatus) {
    where.paymentStatus = paymentStatus;
  }
  if (refundStatus) {
    where.refundStatus = refundStatus;
  }
  if (paymentMethod) {
    where.paymentMethod = paymentMethod;
  }

  const payments = await Payment.findAll({
    where,
    order: [['createdAt', 'DESC']],
    raw: false,
  });

  const bookingIdsFromPayment = new Set();
  const rescheduleIdsFromPayment = new Set();
  payments.forEach((payment) => {
    if (payment.bookingId) {
      bookingIdsFromPayment.add(payment.bookingId);
    }
    try {
      const metadata = JSON.parse(payment.metadata || '{}');
      if (metadata.rescheduleId) {
        rescheduleIdsFromPayment.add(metadata.rescheduleId);
      }
      if (metadata.bookingId) {
        bookingIdsFromPayment.add(metadata.bookingId);
      }
    } catch (err) {}
  });

  const reschedules = rescheduleIdsFromPayment.size > 0
    ? await BookingReschedule.findAll({
        where: { id: { [Op.in]: [...rescheduleIdsFromPayment] } },
        raw: true,
      })
    : [];

  reschedules.forEach((rs) => {
    if (rs.bookingId) bookingIdsFromPayment.add(rs.bookingId);
  });

  const allBookingIds = [...bookingIdsFromPayment];
  const bookings = allBookingIds.length > 0
    ? await Booking.findAll({
        where: { id: { [Op.in]: allBookingIds } },
        include: [
          { model: User, as: 'patient', attributes: ['id', 'firstName', 'lastName', 'email', 'phonenumber'] },
          { model: User, as: 'doctor', attributes: ['id', 'firstName', 'lastName'] },
        ],
      })
    : [];

  const bookingMap = new Map(bookings.map((b) => [b.id, b]));

  payments.forEach((payment) => {
    const metadata = (() => {
      try {
        return JSON.parse(payment.metadata || '{}');
      } catch (err) {
        return {};
      }
    })();

    let linkedBooking = payment.bookingId ? bookingMap.get(payment.bookingId) : null;
    if (!linkedBooking && metadata.rescheduleId) {
      const reschedule = reschedules.find((rs) => rs.id === metadata.rescheduleId);
      if (reschedule && reschedule.bookingId) {
        linkedBooking = bookingMap.get(reschedule.bookingId);
      }
    }
    if (!linkedBooking && metadata.bookingId) {
      linkedBooking = bookingMap.get(metadata.bookingId);
    }

    if (linkedBooking) {
      payment.dataValues.booking = linkedBooking;
    }
  });

  let filteredPayments = payments;
  if (bookingCode) {
    filteredPayments = filteredPayments.filter((payment) => {
      const b = payment.getDataValue('booking');
      return b && b.bookingCode && b.bookingCode.toLowerCase().includes(bookingCode.toLowerCase());
    });
  }
  if (date) {
    filteredPayments = filteredPayments.filter((payment) => {
      const b = payment.getDataValue('booking');
      return b && b.date === date;
    });
  }
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    filteredPayments = filteredPayments.filter((payment) => {
      const paymentDate = new Date(payment.createdAt);
      return paymentDate >= start && paymentDate <= end;
    });
  } else if (year) {
    const yearNum = parseInt(year);
    if (!isNaN(yearNum)) {
      filteredPayments = filteredPayments.filter((payment) => {
        const paymentDate = new Date(payment.createdAt);
        return paymentDate.getFullYear() === yearNum;
      });
    }
  }

  return filteredPayments.map((p) => p.toJSON());
};

const getPaymentStatistics = async () => {
  const totalRevenue = await Payment.sum('amount', {
    where: { paymentStatus: 'P_PAID' },
  });

  const pendingRevenue = await Payment.sum('amount', {
    where: { paymentStatus: 'P_PENDING' },
  });

  const refundedAmount = await Payment.sum('amount', {
    where: { paymentStatus: 'P_REFUNDED' },
  });

  const pendingRefundAmount = await Payment.sum('amount', {
    where: { paymentStatus: 'P_REFUND_PENDING' },
  });

  const totalTransactions = await Payment.count();
  const paidTransactions = await Payment.count({ where: { paymentStatus: 'P_PAID' } });
  const pendingTransactions = await Payment.count({ where: { paymentStatus: 'P_PENDING' } });
  const failedTransactions = await Payment.count({ where: { paymentStatus: 'P_FAILED' } });
  const refundedTransactions = await Payment.count({ where: { paymentStatus: 'P_REFUNDED' } });
  const pendingRefundTransactions = await Payment.count({ where: { paymentStatus: 'P_REFUND_PENDING' } });

  return {
    totalRevenue: totalRevenue || 0,
    pendingRevenue: pendingRevenue || 0,
    refundedAmount: refundedAmount || 0,
    pendingRefundAmount: pendingRefundAmount || 0,
    netRevenue: (totalRevenue || 0) - (refundedAmount || 0),
    totalTransactions,
    paidTransactions,
    pendingTransactions,
    failedTransactions,
    refundedTransactions,
    pendingRefundTransactions,
  };
};

const getPaymentHistoryByBookingCode = async (bookingCode) => {
  const booking = await Booking.findOne({
    where: { bookingCode },
    include: [
      { model: User, as: 'patient', attributes: ['id', 'firstName', 'lastName'] },
      { model: User, as: 'doctor', attributes: ['id', 'firstName', 'lastName'] },
      { model: Clinic, as: 'clinic', attributes: ['id', 'name'] },
    ],
  });
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  const [payments, reschedules] = await Promise.all([
    Payment.findAll({
      where: {
        [Op.or]: [
          { bookingId: booking.id },
          { patientId: booking.patientId },
        ],
      },
      order: [['createdAt', 'ASC']],
      raw: true,
    }),
    BookingReschedule.findAll({
      where: { bookingId: booking.id },
      include: [
        { model: User, as: 'oldDoctor', attributes: ['id', 'firstName', 'lastName'] },
        { model: User, as: 'newDoctor', attributes: ['id', 'firstName', 'lastName'] },
      ],
      order: [['createdAt', 'ASC']],
    }),
  ]);

  const bookingPayments = payments.filter((p) => p.bookingId === booking.id);
  const initialPayment = bookingPayments.find((p) => {
    try {
      const metadata = JSON.parse(p.metadata || '{}');
      return !metadata.rescheduleId;
    } catch {
      return true;
    }
  });

  const historyItems = [];

  if (initialPayment) {
    historyItems.push({
      type: 'INITIAL',
      payment: initialPayment,
      amount: parseFloat(initialPayment.amount) || 0,
      status: initialPayment.paymentStatus,
    });
  }

  reschedules.forEach((reschedule, index) => {
    const reschedulePayment = payments.find((p) => {
      try {
        const metadata = JSON.parse(p.metadata || '{}');
        return metadata.rescheduleId === reschedule.id;
      } catch {
        return false;
      }
    });

    const item = {
      index: index + 1,
      type: 'RESHEDULE',
      reschedule,
      oldDoctor: `${reschedule.oldDoctor?.firstName} ${reschedule.oldDoctor?.lastName}`.trim(),
      newDoctor: `${reschedule.newDoctor?.firstName} ${reschedule.newDoctor?.lastName}`.trim(),
      oldPrice: reschedule.oldPrice,
      newPrice: reschedule.newPrice,
      priceDiff: reschedule.priceDiff,
    };

    if (reschedulePayment) {
      item.payment = reschedulePayment;
      item.amount = parseFloat(reschedulePayment.amount) || 0;
      item.status = reschedulePayment.paymentStatus;
    }

    historyItems.push(item);
  });

  return { booking, historyItems };
};

const approveRefund = async (paymentId, { user, ip }) => {
  const payment = await Payment.findByPk(paymentId, {
    include: [
      {
        model: Booking,
        as: 'booking',
        include: [
          { model: User, as: 'patient' },
          { model: User, as: 'doctor' },
        ],
      },
    ],
  });

  if (!payment) {
    throw new AppError('Payment not found', 404);
  }

  if (payment.paymentStatus !== 'P_REFUND_PENDING' || payment.refundStatus !== 'REF_PENDING') {
    throw new AppError('Payment is not in refund pending state', 400);
  }

  if (payment.paymentMethod === 'PM_VNPAY') {
    if (!payment.transactionCode) {
      throw new AppError('Missing VNPay transaction code for refund', 400);
    }
    if (!payment.paidAt) {
      throw new AppError('Payment has not been paid', 400);
    }

    const isSimulated = payment.transactionCode && payment.transactionCode.startsWith('SIM_');
    const bypassVNPayRefund = process.env.VNP_REFUND_BYPASS === 'true' || isSimulated;

    if (!bypassVNPayRefund) {
      const refundResult = await vnpayService.refund({
        amount: parseFloat(payment.amount),
        txnRef: payment.booking ? payment.booking.bookingCode : undefined,
        transactionNo: payment.transactionCode,
        transactionDate: payment.paidAt,
        createBy: user ? (user.email || `admin_${user.id}`) : 'system',
        ipAddr: ip || '0.0.0.0',
        orderInfo: `Hoan tien dat kham ${payment.booking ? payment.booking.bookingCode : payment.id}`,
      });

      const responseCode = refundResult.vnp_ResponseCode;
      if (responseCode !== '00') {
        await payment.update({ refundStatus: 'REF_FAILED' });
        const message =
          refundResult.vnp_Message ||
          vnpayService.getResponseCodeMeaning(responseCode) ||
          responseCode;
        throw new AppError(`VNPay refund failed: ${message}`, 400);
      }
    } else {
      console.log('[approveRefund] Bypassing VNPay refund API (sandbox / simulated transaction)');
    }
  }

  const t = await sequelize.transaction();
  try {
    const isCOD = payment.paymentMethod === 'PM_COD';
    const updateData = isCOD
      ? { refundStatus: 'REF_APPROVED' }
      : {
          paymentStatus: 'P_REFUNDED',
          refundStatus: 'REF_DONE',
          refundAt: new Date(),
        };

    await payment.update(updateData, { transaction: t });

    const booking = payment.booking;
    if (booking && !isCOD) {
      await booking.update({ statusId: 'S6' }, { transaction: t });

      const scheduleWhere = {
        doctorId: booking.doctorId,
        date: booking.date,
        timeType: booking.timeType,
      };
      if (booking.clinicId) {
        scheduleWhere.clinicId = booking.clinicId;
      }
      const schedule = await Schedule.findOne({ where: scheduleWhere, transaction: t });
      if (schedule && schedule.currentNumber > 0) {
        await schedule.update(
          { currentNumber: schedule.currentNumber - 1 },
          { transaction: t }
        );
      }
    }

    await t.commit();
    return payment;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

module.exports = {
  getPaymentByBookingId,
  getPaymentsByPatient,
  updatePaymentStatus,
  processRefund,
  approveRefund,
  getAllPayments,
  getPaymentStatistics,
  sendDoctorBookingNotification,
  getPaymentHistoryByBookingCode,
};
