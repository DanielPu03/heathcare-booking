const { Booking, Schedule, Payment, User, Doctor_Infor, Specialty, Clinic, Allcode, History, Doctor_Clinic_Specialty, BookingReschedule } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const crypto = require('crypto');
const emailService = require('./email.service');
const paymentService = require('./payment.service');
const { isPastSchedule } = require('./schedule.service');

const generateToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

const generateBookingCode = () => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 900000) + 100000;
  return `HCB${year}${month}${day}${random}`;
};

const getDoctorPrice = async (doctorId) => {
  const doctorInfor = await Doctor_Infor.findOne({
    where: { doctorId },
    include: [
      {
        model: Allcode,
        as: 'priceData',
        foreignKey: 'priceId',
      },
    ],
  });

  if (!doctorInfor || !doctorInfor.priceData) {
    return 0;
  }

  const rawPrice = doctorInfor.priceData.valueEn || doctorInfor.priceData.valueVi || '0';
  const numericPrice = String(rawPrice).replace(/[^0-9]/g, '');
  return parseFloat(numericPrice) || 0;
};

const releaseSchedule = async (schedule, transaction) => {
  if (!schedule) return;

  const whereClause = { doctorId: schedule.doctorId, date: schedule.date, timeType: schedule.timeType };
  if (schedule.clinicId) {
    whereClause.clinicId = schedule.clinicId;
  }

  const reloadedSchedule = await Schedule.findOne({
    where: whereClause,
    transaction,
  });

  if (reloadedSchedule && reloadedSchedule.currentNumber > 0) {
    await reloadedSchedule.decrement('currentNumber', { transaction });
    await reloadedSchedule.reload({ transaction });
    if (!reloadedSchedule.isLocked && reloadedSchedule.currentNumber < reloadedSchedule.maxNumber) {
      await reloadedSchedule.update({ status: 'AVAILABLE' }, { transaction });
    }
  }
};

const checkDuplicateTimeSlot = async (patientId, schedule, transaction, excludeBookingId, patientFields = {}) => {
  const isSelf = !patientFields.patientRelationship || patientFields.patientRelationship === 'SELF';

  const where = {
    patientId,
    doctorId: schedule.doctorId,
    clinicId: schedule.clinicId,
    date: schedule.date,
    timeType: schedule.timeType,
    statusId: { [Op.notIn]: ['S4', 'S6', 'S7'] },
  };

  if (isSelf) {
    
    where.patientRelationship = 'SELF';
  } else {

    where.patientName = patientFields.patientName ?? null;
    where.patientDOB = patientFields.patientDOB ?? null;
    where.patientPhone = patientFields.patientPhone ?? null;
    where.patientGender = patientFields.patientGender ?? null;
    where.patientRelationship = patientFields.patientRelationship ?? null;
  }

  if (excludeBookingId) {
    where.id = { [Op.ne]: excludeBookingId };
  }

  const existingBooking = await Booking.findOne({ where, transaction });
  if (existingBooking) {
    throw new AppError('Bạn đã có lịch khám ở khung giờ này cho người này. Vui lòng chọn khung giờ khác.', 400);
  }
};

const createBooking = async (bookingData) => {
  const { patientId, scheduleId, doctorId, clinicId, date, timeType, reason, patientName, patientEmail, patientPhone, patientDOB, patientGender, patientRelationship, files, paymentMethod } = bookingData;
  const bookingFiles = Array.isArray(files) && files.length > 0 ? JSON.stringify(files) : null;

  const t = await sequelize.transaction();
  let transactionFinished = false;

  try {
    let schedule;

    if (scheduleId) {
      schedule = await Schedule.findByPk(scheduleId, {
        lock: t.LOCK.UPDATE,
        transaction: t,
      });
    } else {
      const whereClause = { doctorId, date, timeType };
      if (clinicId) {
        whereClause.clinicId = clinicId;
      }
      
      schedule = await Schedule.findOne({
        where: whereClause,
        lock: t.LOCK.UPDATE,
        transaction: t,
      });
    }

    if (!schedule) {
      throw new AppError('Schedule not found', 404);
    }

    if (isPastSchedule(schedule.date, schedule.timeType)) {
      if (schedule.status !== 'EXPIRED') {
        await schedule.update({ status: 'EXPIRED' }, { transaction: t });
      }
      await t.commit();
      transactionFinished = true;
      throw new AppError('Khung giờ khám đã bắt đầu, không thể đặt lịch', 400);
    }

    if (schedule.isLocked) {
      throw new AppError('Lịch khám đang bị khóa', 400);
    }

    if (schedule.status !== 'AVAILABLE' || schedule.currentNumber >= schedule.maxNumber) {
      throw new AppError('Khung giờ này vừa được bệnh nhân khác đặt trước. Vui lòng chọn khung giờ khác.', 400);
    }

    await schedule.increment('currentNumber', { transaction: t });
    await schedule.reload({ transaction: t });

    if (schedule.currentNumber >= schedule.maxNumber) {
      await schedule.update({ status: 'FULL' }, { transaction: t });
    }

    const amount = await getDoctorPrice(schedule.doctorId);
    await checkDuplicateTimeSlot(patientId, schedule, t, null, {
      patientName,
      patientDOB,
      patientPhone,
      patientGender,
      patientRelationship,
    });
    const token = generateToken();
    const bookingCode = generateBookingCode();
    const stt = schedule.currentNumber;

    if (paymentMethod === 'PM_VNPAY') {
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      const metadata = JSON.stringify({
        patientId,
        doctorId: schedule.doctorId,
        clinicId: schedule.clinicId,
        date: schedule.date,
        timeType: schedule.timeType,
        reason,
        token,
        bookingCode,
        stt,
        patientName,
        patientEmail,
        patientPhone,
        patientDOB,
        patientGender,
        patientRelationship,
        files: bookingFiles,
      });

      const payment = await Payment.create(
        {
          bookingId: null,
          patientId,
          amount,
          paymentMethod,
          paymentStatus: 'P_PENDING',
          refundStatus: 'REF_NONE',
          metadata,
          expiresAt,
        },
        { transaction: t }
      );

      await t.commit();
      transactionFinished = true;

      return { payment };
    }

    const booking = await Booking.create(
      {
        patientId,
        doctorId: schedule.doctorId,
        clinicId: schedule.clinicId, 
        date: schedule.date,
        timeType: schedule.timeType,
        statusId: 'S1',
        reason,
        token,
        bookingCode,
        stt,
        patientName,
        patientEmail,
        patientPhone,
        patientDOB,
        patientGender,
        patientRelationship,
        files: bookingFiles,
      },
      { transaction: t }
    );

    const payment = await Payment.create(
      {
        bookingId: booking.id,
        patientId,
        amount,
        paymentMethod: paymentMethod || 'PM_COD',
        paymentStatus: 'P_PENDING',
        refundStatus: 'REF_NONE',
      },
      { transaction: t }
    );

    await t.commit();
    transactionFinished = true;



    setImmediate(async () => {
      try {
        const [doctor, patient, clinic, timeAllcode] = await Promise.all([
          User.findByPk(booking.doctorId),
          User.findByPk(booking.patientId),
          Clinic.findByPk(booking.clinicId),
          Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } }),
        ]);

        const emailRecipient = booking.patientEmail || patient?.email;
        const patientName = booking.patientName || `${patient?.firstName || ''} ${patient?.lastName || ''}`.trim();
        const patientPhone = booking.patientPhone || patient?.phoneNumber || 'Chưa cập nhật';

        if (emailRecipient) {
          await emailService.sendBookingConfirmation({
            patientEmail: emailRecipient,
            patientName,
            patientPhone,
            doctorName: `${doctor?.firstName || ''} ${doctor?.lastName || ''}`.trim(),
            date: booking.date,
            time: timeAllcode?.valueVi || booking.timeType,
            token: booking.token,
            bookingCode: booking.bookingCode,
            clinicName: clinic?.name || 'Healthcare Clinic',
            isConfirmation: false,
            paymentMethod: null,
            paymentStatus: null,
            amount: '',
          });
        }
      } catch (emailError) {
        console.error('Error sending patient booking success email:', emailError);
      }

      try {
        await paymentService.sendDoctorBookingNotification(booking);
      } catch (emailError) {
        console.error('Error sending doctor new booking notification:', emailError);
      }
    });

    return { booking, payment };
  } catch (error) {
    if (!transactionFinished) {
      await t.rollback();
    }
    throw error;
  }
};

const getBookingsByPatient = async (patientId) => {
  const bookings = await Booking.findAll({
    where: { patientId },
    include: [
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
        include: [
          {
            model: Doctor_Infor,
            as: 'doctorInfor',
            include: [
              {
                model: Allcode,
                as: 'priceData',
                foreignKey: 'priceId',
              },
            ],
          },
          {
            model: Specialty,
            as: 'specialties',
            attributes: ['id', 'name'],
            through: { attributes: [] },
          },
        ],
      },
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'image', 'gender'],
      },
      {
        model: Clinic,
        as: 'clinic',
        attributes: ['id', 'name', 'address'],
      },
      {
        model: Payment,
        as: 'payment',
      },
      {
        model: BookingReschedule,
        as: 'reschedules',
        include: [
          {
            model: User,
            as: 'oldDoctor',
            attributes: ['id', 'firstName', 'lastName'],
          },
          {
            model: User,
            as: 'newDoctor',
            attributes: ['id', 'firstName', 'lastName'],
          },
        ],
        order: [['createdAt', 'DESC']],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  const patientPayments = await Payment.findAll({
    where: { patientId },
    raw: true,
  });

  bookings.forEach((booking) => {
    const rescheduleIds = (booking.reschedules || []).map((r) => r.id);
    const diffPayment = patientPayments.find((p) => {
      try {
        const metadata = JSON.parse(p.metadata || '{}');
        return (
          metadata.rescheduleId &&
          rescheduleIds.includes(metadata.rescheduleId) &&
          metadata.type === 'RESCHEDULE_PRICE_DIFF_PAYMENT'
        );
      } catch (err) {
        return false;
      }
    });
    if (diffPayment) {
      booking.setDataValue('diffPayment', diffPayment);
    }

    const refundPayment = patientPayments.find((p) => {
      try {
        const metadata = JSON.parse(p.metadata || '{}');
        return (
          metadata.rescheduleId &&
          rescheduleIds.includes(metadata.rescheduleId) &&
          metadata.type === 'RESCHEDULE_PRICE_DIFF_REFUND'
        );
      } catch (err) {
        return false;
      }
    });
    if (refundPayment) {
      booking.setDataValue('refundPayment', refundPayment);
    }

    const initialPayment = patientPayments.find((p) => {
      try {
        const metadata = JSON.parse(p.metadata || '{}');
        return p.bookingId === booking.id && !metadata.rescheduleId;
      } catch (err) {
        return p.bookingId === booking.id;
      }
    });
    if (initialPayment) {
      booking.setDataValue('payment', initialPayment);
    }
  });

  return bookings;
};

const getBookingsByDoctor = async (doctorId) => {
  const bookings = await Booking.findAll({
    where: { doctorId },
    include: [
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'],
      },
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
        include: [
          {
            model: Specialty,
            as: 'specialties',
            attributes: ['id', 'name'],
            through: { attributes: [] },
          },
          {
            model: Clinic,
            as: 'clinics',
            attributes: ['id', 'name', 'address'],
            through: { attributes: [] },
          },
        ],
      },
      {
        model: Clinic,
        as: 'clinic',
        attributes: ['id', 'name', 'address'],
      },
      {
        model: Payment,
        as: 'payment',
      },
      {
        model: BookingReschedule,
        as: 'reschedules',
        include: [
          { model: User, as: 'oldDoctor', attributes: ['id', 'firstName', 'lastName'] },
          { model: User, as: 'newDoctor', attributes: ['id', 'firstName', 'lastName'] },
        ],
        order: [['createdAt', 'DESC']],
      },
    ],
    order: [['date', 'DESC'], ['timeType', 'ASC']],
  });

  const patientIds = [...new Set(bookings.map((b) => b.patientId).filter(Boolean))];
  if (patientIds.length > 0) {
    const payments = await Payment.findAll({
      where: { patientId: { [Op.in]: patientIds } },
      raw: true,
    });
    bookings.forEach((booking) => {
      const rescheduleIds = (booking.reschedules || []).map((r) => r.id);
      const diffPayment = payments.find((p) => {
        try {
          const metadata = JSON.parse(p.metadata || '{}');
          return (
            metadata.rescheduleId &&
            rescheduleIds.includes(metadata.rescheduleId) &&
            metadata.type === 'RESCHEDULE_PRICE_DIFF_PAYMENT'
          );
        } catch (err) {
          return false;
        }
      });
      if (diffPayment) {
        booking.setDataValue('diffPayment', diffPayment);
      }

      const refundPayment = payments.find((p) => {
        try {
          const metadata = JSON.parse(p.metadata || '{}');
          return (
            metadata.rescheduleId &&
            rescheduleIds.includes(metadata.rescheduleId) &&
            metadata.type === 'RESCHEDULE_PRICE_DIFF_REFUND'
          );
        } catch (err) {
          return false;
        }
      });
      if (refundPayment) {
        booking.setDataValue('refundPayment', refundPayment);
      }

      const initialPayment = payments.find((p) => {
        try {
          const metadata = JSON.parse(p.metadata || '{}');
          return p.bookingId === booking.id && !metadata.rescheduleId;
        } catch (err) {
          return p.bookingId === booking.id;
        }
      });
      if (initialPayment) {
        booking.setDataValue('payment', initialPayment);
      }
    });
  }

  return bookings;
};

const getBookingsBySchedule = async (scheduleId) => {
  // Get schedule info first
  const { Schedule } = require('../models');
  const schedule = await Schedule.findByPk(scheduleId);

  if (!schedule) {
    return [];
  }

  // Query bookings by date, timeType, and doctorId
  const bookings = await Booking.findAll({
    where: {
      date: schedule.date,
      timeType: schedule.timeType,
      doctorId: schedule.doctorId,
    },
    include: [
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'],
      },
      {
        model: Payment,
        as: 'payment',
      },
    ],
    order: [['createdAt', 'ASC']],
  });
  return bookings;
};

const getBookingById = async (id) => {
  const booking = await Booking.findByPk(id, {
    include: [
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'],
      },
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
        include: [
          {
            model: Specialty,
            as: 'specialties',
            attributes: ['id', 'name'],
            through: { attributes: [] },
          },
          {
            model: Clinic,
            as: 'clinics',
            attributes: ['id', 'name', 'address'],
            through: { attributes: [] },
          },
        ],
      },
      {
        model: Clinic,
        as: 'clinic',
        attributes: ['id', 'name', 'address'],
      },
      {
        model: Payment,
        as: 'payment',
      },
    ],
  });

  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  return booking;
};

const updateBookingStatus = async (id, statusId) => {
  const booking = await Booking.findByPk(id);
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  const oldStatusId = booking.statusId;

  if (statusId === 'S3') {
    const payment = await Payment.findOne({ where: { bookingId: id } });
    if (!payment || payment.paymentStatus !== 'P_PAID') {
      throw new AppError('Bệnh nhân chưa thanh toán. Không thể bắt đầu khám.', 400);
    }
    const pendingDiffPayment = await Payment.findOne({
      where: {
        patientId: booking.patientId,
        paymentStatus: 'P_PENDING',
      },
    });
    if (pendingDiffPayment) {
      try {
        const metadata = JSON.parse(pendingDiffPayment.metadata || '{}');
        if (metadata.bookingId === booking.id) {
          throw new AppError('Bệnh nhân chưa thanh toán chênh lệch. Không thể bắt đầu khám.', 400);
        }
      } catch (err) {}
    }
  }

  await booking.update({ statusId });

  if (statusId === 'S2' && oldStatusId !== 'S2') {
    setImmediate(async () => {
      try {
        const bookingWithDetails = await Booking.findByPk(id, {
          include: [
            { model: User, as: 'patient' },
            { model: User, as: 'doctor' },
            { model: Payment, as: 'payment' },
          ],
        });
        const timeAllcode = await Allcode.findOne({ where: { keyMap: bookingWithDetails.timeType, type: 'TIME' } });
        const clinic = await Clinic.findByPk(bookingWithDetails.clinicId);

        const emailRecipient = bookingWithDetails.patientEmail || bookingWithDetails.patient?.email;
        const patientName = bookingWithDetails.patientName || `${bookingWithDetails.patient?.firstName || ''} ${bookingWithDetails.patient?.lastName || ''}`.trim();
        const patientPhone = bookingWithDetails.patientPhone || bookingWithDetails.patient?.phoneNumber || 'Chưa cập nhật';
        const payment = bookingWithDetails.payment;
        const paymentMethodLabel = payment?.paymentMethod === 'PM_COD'
          ? 'Thanh toán tại phòng khám'
          : payment?.paymentMethod === 'PM_VNPAY'
          ? 'VNPay'
          : payment?.paymentMethod;
        const paymentStatusLabel = payment?.paymentStatus === 'P_PAID'
          ? 'Đã thanh toán'
          : payment?.paymentStatus === 'P_PENDING'
          ? 'Chưa thanh toán'
          : payment?.paymentStatus;
        const amount = payment?.paymentStatus === 'P_PAID' && payment?.amount
          ? `${payment.amount.toLocaleString('vi-VN')} VNĐ`
          : '';

        if (emailRecipient) {
          await emailService.sendBookingConfirmation({
            patientEmail: emailRecipient,
            patientName,
            patientPhone,
            doctorName: `${bookingWithDetails.doctor?.firstName || ''} ${bookingWithDetails.doctor?.lastName || ''}`.trim(),
            date: bookingWithDetails.date,
            time: timeAllcode?.valueVi || bookingWithDetails.timeType,
            token: bookingWithDetails.token,
            bookingCode: bookingWithDetails.bookingCode,
            clinicName: clinic?.name || 'Healthcare Clinic',
            isConfirmation: true,
            paymentMethod: paymentMethodLabel,
            paymentStatus: paymentStatusLabel,
            amount,
          });
        }
      } catch (emailError) {
        console.error('Error sending doctor confirmed email:', emailError);
      }
    });
  }

  return booking;
};

const cancelBooking = async (id, patientId) => {
  const booking = await Booking.findByPk(id);
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.patientId !== patientId) {
    throw new AppError('You can only cancel your own bookings', 403);
  }

  if (booking.statusId === 'S3' || booking.statusId === 'S4' || booking.statusId === 'S6' || booking.statusId === 'S7') {
    throw new AppError('Cannot cancel completed or cancelled booking', 400);
  }

  const t = await sequelize.transaction();

  try {
    // Check payment status to determine booking status
    const payment = await Payment.findOne({
      where: { bookingId: booking.id },
      transaction: t,
    });

    let newBookingStatus = 'S4'; // Default: Cancelled by Patient (no payment)
    
    if (payment) {
      if (payment.paymentStatus === 'P_PAID') {
        // If payment is paid, set to S7 (Refund Pending) and update payment to P_REFUND_PENDING
        newBookingStatus = 'S7';
        await payment.update({
          paymentStatus: 'P_REFUND_PENDING',
          refundStatus: 'REF_PENDING',
        }, { transaction: t });
      } else if (payment.paymentStatus === 'P_PENDING') {
        // COD / not paid yet: cancel the pending payment
        await payment.update({
          paymentStatus: 'P_CANCELLED',
        }, { transaction: t });
      }
    }

    await booking.update({ statusId: newBookingStatus }, { transaction: t });

    const whereClause = { doctorId: booking.doctorId, date: booking.date, timeType: booking.timeType };
    // If booking has clinicId, include it in the where clause
    if (booking.clinicId) {
      whereClause.clinicId = booking.clinicId;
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

    await t.commit();

    // Send cancellation email to patient
    try {
      const patient = await User.findByPk(patientId);
      const doctor = await User.findByPk(booking.doctorId);
      const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

      // Use patientEmail for family member booking, user email for self booking
      const emailRecipient = booking.patientRelationship === 'SELF'
        ? patient?.email
        : booking.patientEmail;
      const nameRecipient = booking.patientRelationship === 'SELF'
        ? `${patient?.firstName} ${patient?.lastName}`
        : booking.patientName;

      await emailService.sendBookingCancellation({
        patientEmail: emailRecipient,
        patientName: nameRecipient,
        doctorName: `${doctor.firstName} ${doctor.lastName}`,
        date: booking.date,
        time: timeAllcode?.valueVi || booking.timeType,
      });
    } catch (emailError) {
      console.error('Error sending patient cancellation email:', emailError);
    }

    // Send cancellation notification to doctor
    try {
      const doctor = await User.findByPk(booking.doctorId);
      const patient = await User.findByPk(patientId);
      const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

      if (doctor?.email) {
        await emailService.sendDoctorBookingCancelledEmail({
          doctorEmail: doctor.email,
          doctorName: `${doctor.firstName} ${doctor.lastName}`,
          patientName: `${patient.firstName} ${patient.lastName}`,
          date: booking.date,
          time: timeAllcode?.valueVi || booking.timeType,
        });
      }
    } catch (emailError) {
      console.error('Error sending doctor cancellation email:', emailError);
    }

    return { message: newBookingStatus === 'S7' ? 'Đang chờ hoàn tiền' : 'Đã hủy thành công', bookingStatus: newBookingStatus };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const getAllBookings = async (options = {}) => {
  const { statusId, doctorId, date, bookingCode, timeType } = options;
  const where = {};

  if (statusId) {
    where.statusId = statusId;
  }
  if (doctorId) {
    where.doctorId = doctorId;
  }
  if (date) {
    where.date = date;
  }
  if (timeType) {
    where.timeType = timeType;
  }
  if (bookingCode && bookingCode.trim()) {
    where.bookingCode = { [Op.like]: `%${bookingCode.trim()}%` };
  }

  const bookings = await Booking.findAll({
    where,
    include: [
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'],
      },
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
        include: [
          {
            model: Doctor_Infor,
            as: 'doctorInfor',
            include: [
              {
                model: Allcode,
                as: 'priceData',
                foreignKey: 'priceId',
              },
            ],
          },
        ],
      },
      {
        model: Payment,
        as: 'payment',
      },
      {
        model: Clinic,
        as: 'clinic',
        attributes: ['id', 'name'],
      },
    ],
    order: [['date', 'DESC'], ['timeType', 'ASC']],
  });
  return bookings;
};

const adminCancelBooking = async (id) => {
  const booking = await Booking.findByPk(id);
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.statusId === 'S3' || booking.statusId === 'S4') {
    throw new AppError('Cannot cancel completed or cancelled booking', 400);
  }

  const t = await sequelize.transaction();

  try {
    await booking.update({ statusId: 'S6' }, { transaction: t });

    const whereClause = { doctorId: booking.doctorId, date: booking.date, timeType: booking.timeType };
    // If booking has clinicId, include it in the where clause
    if (booking.clinicId) {
      whereClause.clinicId = booking.clinicId;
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

    await t.commit();

    // Send cancellation email to patient
    try {
      const patient = await User.findByPk(booking.patientId);
      const doctor = await User.findByPk(booking.doctorId);
      const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

      // Use patientEmail for family member booking, user email for self booking
      const emailRecipient = booking.patientRelationship === 'SELF'
        ? patient?.email
        : booking.patientEmail;
      const nameRecipient = booking.patientRelationship === 'SELF'
        ? `${patient?.firstName} ${patient?.lastName}`
        : booking.patientName;

      await emailService.sendBookingCancellation({
        patientEmail: emailRecipient,
        patientName: nameRecipient,
        doctorName: `${doctor.firstName} ${doctor.lastName}`,
        date: booking.date,
        time: timeAllcode?.valueVi || booking.timeType,
      });
    } catch (emailError) {
      console.error('Error sending patient cancellation email:', emailError);
    }

    return { message: 'Booking cancelled by admin successfully' };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const doctorCancelBooking = async (id, reason = '') => {
  const booking = await Booking.findByPk(id);
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (['S3', 'S4', 'S6', 'S7'].includes(booking.statusId)) {
    throw new AppError('Cannot cancel completed or cancelled booking', 400);
  }

  const t = await sequelize.transaction();

  try {
    await booking.update({ statusId: 'S8', cancelReason: reason }, { transaction: t });

    const whereClause = { doctorId: booking.doctorId, date: booking.date, timeType: booking.timeType };
    if (booking.clinicId) {
      whereClause.clinicId = booking.clinicId;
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

    await t.commit();

    setImmediate(async () => {
      try {
        const patient = await User.findByPk(booking.patientId);
        const doctor = await User.findByPk(booking.doctorId);
        const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

        const emailRecipient = booking.patientRelationship === 'SELF'
          ? patient?.email
          : booking.patientEmail;
        const nameRecipient = booking.patientRelationship === 'SELF'
          ? `${patient?.firstName} ${patient?.lastName}`
          : booking.patientName;

        await emailService.sendBookingCancellation({
          patientEmail: emailRecipient,
          patientName: nameRecipient,
          doctorName: `${doctor.firstName} ${doctor.lastName}`,
          date: booking.date,
          time: timeAllcode?.valueVi || booking.timeType,
        });
      } catch (emailError) {
        console.error('Error sending doctor cancellation email:', emailError);
      }
    });

    return { message: 'Booking cancelled by doctor successfully' };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const adminPaymentFailed = async (id) => {
  const booking = await Booking.findByPk(id, {
    include: [{ model: Payment, as: 'payment' }],
  });
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }

  if (['S3', 'S4', 'S6', 'S7'].includes(booking.statusId)) {
    throw new AppError('Cannot cancel completed or cancelled booking', 400);
  }

  const t = await sequelize.transaction();

  try {
    if (booking.payment && booking.payment.paymentStatus === 'P_PENDING') {
      await booking.payment.update({ paymentStatus: 'P_FAILED' }, { transaction: t });
    }

    await booking.update({ statusId: 'S6' }, { transaction: t });

    const whereClause = { doctorId: booking.doctorId, date: booking.date, timeType: booking.timeType };
    if (booking.clinicId) {
      whereClause.clinicId = booking.clinicId;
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

    await t.commit();

    try {
      const patient = await User.findByPk(booking.patientId);
      const doctor = await User.findByPk(booking.doctorId);
      const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

      const emailRecipient = booking.patientRelationship === 'SELF'
        ? patient?.email
        : booking.patientEmail;
      const nameRecipient = booking.patientRelationship === 'SELF'
        ? `${patient?.firstName} ${patient?.lastName}`
        : booking.patientName;

      if (emailRecipient) {
        await emailService.sendBookingCancellation({
          patientEmail: emailRecipient,
          patientName: nameRecipient,
          doctorName: `${doctor.firstName} ${doctor.lastName}`,
          date: booking.date,
          time: timeAllcode?.valueVi || booking.timeType,
        });
      }
    } catch (emailError) {
      console.error('Error sending payment failed cancellation email:', emailError);
    }

    return { message: 'Đã hủy lịch hẹn do thanh toán thất bại' };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const createReexamination = async (patientId, { historyId, scheduleId, reason, paymentMethod }) => {
  const t = await sequelize.transaction();
  let transactionFinished = false;

  try {
    const [history, patient] = await Promise.all([
      History.findByPk(historyId, {
        include: [{ model: Booking, as: 'booking' }],
        transaction: t,
      }),
      User.findByPk(patientId, { transaction: t }),
    ]);

    if (!history) {
      throw new AppError('Không tìm thấy hồ sơ khám', 404);
    }

    if (!history.reexaminationDate) {
      throw new AppError('Lịch sử khám này chưa được bác sĩ đề nghị tái khám', 400);
    }

    if (history.patientId !== patientId) {
      throw new AppError('Bạn không có quyền đặt tái khám cho hồ sơ này', 403);
    }

    const existingReexamination = await Booking.findOne({
      where: {
        parentBookingId: history.bookingId,
        isReexamination: true,
        patientId,
        statusId: { [Op.notIn]: ['S4', 'S6', 'S7'] },
      },
    });

    if (existingReexamination) {
      throw new AppError('Bạn đã có lịch tái khám từ lần khám này. Vui lòng kiểm tra lịch khám của bạn.', 400);
    }

    const schedule = await Schedule.findByPk(scheduleId, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!schedule) {
      throw new AppError('Không tìm thấy lịch khám', 404);
    }

    if (isPastSchedule(schedule.date, schedule.timeType)) {
      if (schedule.status !== 'EXPIRED') {
        await schedule.update({ status: 'EXPIRED' }, { transaction: t });
      }
      await t.commit();
      transactionFinished = true;
      throw new AppError('Khung giờ khám đã bắt đầu, không thể đặt lịch', 400);
    }

    if (schedule.isLocked) {
      throw new AppError('Lịch khám đang bị khóa', 400);
    }

    if (schedule.status !== 'AVAILABLE' || schedule.currentNumber >= schedule.maxNumber) {
      throw new AppError('Khung giờ này vừa được bệnh nhân khác đặt trước. Vui lòng chọn khung giờ khác.', 400);
    }

    if (schedule.doctorId !== history.doctorId) {
      throw new AppError('Bạn chỉ có thể đặt tái khám với chính bác sĩ đã khám trước đó', 400);
    }

    await schedule.increment('currentNumber', { transaction: t });
    await schedule.reload({ transaction: t });

    if (schedule.currentNumber >= schedule.maxNumber) {
      await schedule.update({ status: 'FULL' }, { transaction: t });
    }

    const amount = await getDoctorPrice(history.doctorId);
    const reexaminationPatientName = `${patient?.firstName || ''} ${patient?.lastName || ''}`.trim() || null;
    await checkDuplicateTimeSlot(patientId, schedule, t, null, {
      patientName: reexaminationPatientName,
      patientDOB: null,
      patientPhone: patient?.phoneNumber || null,
      patientGender: null,
      patientRelationship: 'SELF',
    });
    const token = generateToken();
    const bookingCode = generateBookingCode();
    const stt = schedule.currentNumber;

    if (paymentMethod === 'PM_VNPAY') {
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      const metadata = JSON.stringify({
        patientId,
        doctorId: schedule.doctorId,
        clinicId: schedule.clinicId,
        date: schedule.date,
        timeType: schedule.timeType,
        historyId,
        parentBookingId: history.bookingId,
        isReexamination: true,
        reason: reason || 'Tái khám',
        token,
        bookingCode,
        stt,
        patientName: reexaminationPatientName,
        patientEmail: patient?.email || null,
        patientPhone: patient?.phoneNumber || null,
        patientDOB: null,
        patientGender: null,
        patientRelationship: 'SELF',
      });

      const payment = await Payment.create(
        {
          bookingId: null,
          patientId,
          amount,
          paymentMethod,
          paymentStatus: 'P_PENDING',
          refundStatus: 'REF_NONE',
          metadata,
          expiresAt,
        },
        { transaction: t }
      );

      await t.commit();
      transactionFinished = true;

      return { payment };
    }

    const booking = await Booking.create(
      {
        patientId,
        doctorId: schedule.doctorId,
        clinicId: schedule.clinicId,
        date: schedule.date,
        timeType: schedule.timeType,
        statusId: 'S1',
        reason: reason || 'Tái khám',
        token,
        bookingCode,
        stt,
        parentBookingId: history.bookingId,
        isReexamination: true,
        patientName: reexaminationPatientName,
        patientEmail: patient?.email || null,
        patientPhone: patient?.phoneNumber || null,
        patientDOB: null,
        patientGender: null,
        patientRelationship: 'SELF',
        files: null,
      },
      { transaction: t }
    );

    const payment = await Payment.create(
      {
        bookingId: booking.id,
        patientId,
        amount,
        paymentMethod,
        paymentStatus: 'P_PENDING',
        refundStatus: 'REF_NONE',
      },
      { transaction: t }
    );

    await t.commit();
    transactionFinished = true;

    setImmediate(async () => {
      try {
        const [doctor, clinic, timeAllcode] = await Promise.all([
          User.findByPk(booking.doctorId),
          Clinic.findByPk(booking.clinicId),
          Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } }),
        ]);

        const emailRecipient = booking.patientEmail;
        const patientName = booking.patientName;
        const patientPhone = booking.patientPhone || 'Chưa cập nhật';

        if (emailRecipient) {
          await emailService.sendBookingConfirmation({
            patientEmail: emailRecipient,
            patientName,
            patientPhone,
            doctorName: `${doctor?.firstName || ''} ${doctor?.lastName || ''}`.trim(),
            date: booking.date,
            time: timeAllcode?.valueVi || booking.timeType,
            token: booking.token,
            bookingCode: booking.bookingCode,
            clinicName: clinic?.name || 'Healthcare Clinic',
            isConfirmation: false,
            paymentMethod: null,
            paymentStatus: null,
            amount: '',
          });
        }
      } catch (emailError) {
        console.error('Error sending re-examination booking email:', emailError);
      }

      try {
        await paymentService.sendDoctorBookingNotification(booking);
      } catch (emailError) {
        console.error('Error sending doctor re-examination notification:', emailError);
      }
    });

    return { booking, payment };
  } catch (error) {
    if (!transactionFinished) {
      await t.rollback();
    }
    throw error;
  }
};

const createBookingFromPayment = async (payment, transaction, transactionCode = null) => {
  const data = payment.metadata ? JSON.parse(payment.metadata) : {};

  const schedule = await Schedule.findOne({
    where: {
      doctorId: data.doctorId,
      clinicId: data.clinicId,
      date: data.date,
      timeType: data.timeType,
    },
    transaction,
  });

  const stt = schedule ? schedule.currentNumber : data.stt;

  const booking = await Booking.create(
    {
      patientId: data.patientId,
      doctorId: data.doctorId,
      clinicId: data.clinicId,
      date: data.date,
      timeType: data.timeType,
      statusId: 'S1',
      reason: data.reason,
      token: data.token,
      bookingCode: data.bookingCode,
      stt,
      patientName: data.patientName,
      patientEmail: data.patientEmail,
      patientPhone: data.patientPhone,
      patientDOB: data.patientDOB,
      patientGender: data.patientGender,
      patientRelationship: data.patientRelationship || 'SELF',
      parentBookingId: data.parentBookingId || null,
      isReexamination: data.isReexamination || false,
      files: data.files,
    },
    { transaction }
  );

  await payment.update(
    {
      bookingId: booking.id,
      paymentStatus: 'P_PAID',
      transactionCode,
      paidAt: new Date(),
    },
    { transaction }
  );

  setImmediate(async () => {
    try {
      const [doctor, clinic, timeAllcode] = await Promise.all([
        User.findByPk(booking.doctorId),
        Clinic.findByPk(booking.clinicId),
        Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } }),
      ]);

      const emailRecipient = booking.patientEmail;
      const patientName = booking.patientName;
      const patientPhone = booking.patientPhone || 'Chưa cập nhật';

      if (emailRecipient) {
        await emailService.sendBookingConfirmation({
          patientEmail: emailRecipient,
          patientName,
          patientPhone,
          doctorName: `${doctor?.firstName || ''} ${doctor?.lastName || ''}`.trim(),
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
      console.error('Error sending VNPay payment success email:', emailError);
    }

    try {
      await paymentService.sendDoctorBookingNotification(booking);
    } catch (emailError) {
      console.error('Error sending doctor VNPay payment notification:', emailError);
    }
  });

  return { booking, payment };
};

const adminRescheduleDoctor = async ({ bookingId, newDoctorId, newDate, newTimeType, reason, changedBy }) => {
  const t = await sequelize.transaction();

  try {
    const booking = await Booking.findByPk(bookingId, { transaction: t });
    if (!booking) {
      throw new AppError('Không tìm thấy lịch khám', 404);
    }

    if (booking.statusId !== 'S8') {
      throw new AppError('Lịch khám không ở trạng thái chờ admin đổi bác sĩ', 400);
    }

    const newDoctor = await User.findByPk(newDoctorId, { transaction: t });
    if (!newDoctor || newDoctor.roleId !== 'R2' || newDoctor.status !== 'ACTIVE') {
      throw new AppError('Bác sĩ mới không hợp lệ', 400);
    }

    const [oldDoctorRelations, newDoctorRelations] = await Promise.all([
      Doctor_Clinic_Specialty.findAll({
        where: { doctorId: booking.doctorId, clinicId: booking.clinicId },
        transaction: t,
      }),
      Doctor_Clinic_Specialty.findAll({
        where: { doctorId: newDoctorId, clinicId: booking.clinicId },
        transaction: t,
      }),
    ]);

    if (newDoctorRelations.length === 0) {
      throw new AppError('Bác sĩ mới không thuộc phòng khám này', 400);
    }

    const oldSpecialtyIds = new Set(oldDoctorRelations.map((r) => r.specialtyId));
    const hasMatchingSpecialty = newDoctorRelations.some((r) => oldSpecialtyIds.has(r.specialtyId));
    if (!hasMatchingSpecialty) {
      throw new AppError('Bác sĩ mới không có chuyên khoa phù hợp', 400);
    }

    if (Number(newDoctorId) === Number(booking.doctorId) && newDate === booking.date && newTimeType === booking.timeType) {
      throw new AppError('Lịch mới phải khác lịch hiện tại', 400);
    }

    const newSchedule = await Schedule.findOne({
      where: { doctorId: newDoctorId, clinicId: booking.clinicId, date: newDate, timeType: newTimeType },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!newSchedule) {
      throw new AppError('Không tìm thấy lịch khám cho bác sĩ đã chọn', 404);
    }

    if (newSchedule.status !== 'AVAILABLE' || newSchedule.currentNumber >= newSchedule.maxNumber) {
      throw new AppError('Khung giờ đã chọn đã đầy hoặc không khả dụng', 400);
    }

    const existingBooking = await Booking.findOne({
      where: {
        id: { [Op.ne]: bookingId },
        doctorId: newDoctorId,
        clinicId: booking.clinicId,
        date: newDate,
        timeType: newTimeType,
        statusId: { [Op.notIn]: ['S4', 'S6', 'S7'] },
      },
      transaction: t,
    });

    if (existingBooking) {
      throw new AppError('Bác sĩ mới đã có lịch khám khác tại khung giờ này', 400);
    }

    const oldSchedule = await Schedule.findOne({
      where: { doctorId: booking.doctorId, clinicId: booking.clinicId, date: booking.date, timeType: booking.timeType },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (oldSchedule && oldSchedule.currentNumber > 0) {
      await oldSchedule.decrement('currentNumber', { transaction: t });
      await oldSchedule.reload({ transaction: t });
      if (!oldSchedule.isLocked && oldSchedule.currentNumber < oldSchedule.maxNumber && oldSchedule.status === 'FULL') {
        await oldSchedule.update({ status: 'AVAILABLE' }, { transaction: t });
      }
    }

    await newSchedule.increment('currentNumber', { transaction: t });
    await newSchedule.reload({ transaction: t });
    if (newSchedule.currentNumber >= newSchedule.maxNumber) {
      await newSchedule.update({ status: 'FULL' }, { transaction: t });
    }

    const oldDoctorId = booking.doctorId;
    const oldDate = booking.date;
    const oldTimeType = booking.timeType;

    // Tính toán chênh lệch giá khám bệnh
    const payment = await Payment.findOne({ where: { bookingId }, transaction: t });
    const oldPrice = payment ? parseFloat(payment.amount) : 0;
    const newPrice = await getDoctorPrice(newDoctorId);
    const priceDiff = newPrice - oldPrice;

    await booking.update(
      {
        doctorId: newDoctorId,
        date: newDate,
        timeType: newTimeType,
        statusId: 'S9',
      },
      { transaction: t }
    );

    await BookingReschedule.create(
      {
        bookingId,
        oldDoctorId,
        newDoctorId,
        oldDate,
        newDate,
        oldTimeType,
        newTimeType,
        reason,
        changedBy,
        requester: 'DOCTOR_CANCELLATION',
        status: 'PENDING',
        oldPrice,
        newPrice,
        priceDiff,
      },
      { transaction: t }
    );

    await t.commit();

    setImmediate(async () => {
      try {
        const bookingWithDetails = await Booking.findByPk(bookingId, {
          include: [
            { model: User, as: 'patient' },
            { model: User, as: 'doctor' },
            { model: Clinic, as: 'clinic' },
            { model: Payment, as: 'payment' },
          ],
        });

        const oldDoctor = await User.findByPk(oldDoctorId);
        const timeAllcode = await Allcode.findOne({ where: { keyMap: newTimeType, type: 'TIME' } });

        const emailRecipient = bookingWithDetails.patientRelationship === 'SELF'
          ? bookingWithDetails.patient?.email
          : bookingWithDetails.patientEmail;
        const nameRecipient = bookingWithDetails.patientRelationship === 'SELF'
          ? `${bookingWithDetails.patient?.firstName || ''} ${bookingWithDetails.patient?.lastName || ''}`.trim()
          : bookingWithDetails.patientName;

        await emailService.sendBookingRescheduledToPatient({
          patientEmail: emailRecipient,
          patientName: nameRecipient,
          doctorName: `${bookingWithDetails.doctor?.firstName || ''} ${bookingWithDetails.doctor?.lastName || ''}`.trim(),
          oldDoctorName: `${oldDoctor?.firstName || ''} ${oldDoctor?.lastName || ''}`.trim(),
          clinicName: bookingWithDetails.clinic?.name || 'Healthcare Clinic',
          date: newDate,
          time: timeAllcode?.valueVi || newTimeType,
          bookingCode: bookingWithDetails.bookingCode,
          reason,
        });

        await emailService.sendDoctorNewBookingEmail({
          doctorEmail: bookingWithDetails.doctor?.email,
          doctorName: `${bookingWithDetails.doctor?.firstName || ''} ${bookingWithDetails.doctor?.lastName || ''}`.trim(),
          patientName: nameRecipient,
          patientPhone: bookingWithDetails.patientPhone || bookingWithDetails.patient?.phoneNumber || 'Chưa cập nhật',
          date: newDate,
          time: timeAllcode?.valueVi || newTimeType,
          clinicName: bookingWithDetails.clinic?.name || 'Healthcare Clinic',
          bookingCode: bookingWithDetails.bookingCode,
        });
      } catch (emailError) {
        console.error('Error sending reschedule notification emails:', emailError);
      }
    });

    return { booking };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const patientConfirmReschedule = async (bookingId, patientId) => {
  const t = await sequelize.transaction();

  try {
    const booking = await Booking.findByPk(bookingId, { transaction: t });
    if (!booking) {
      throw new AppError('Không tìm thấy lịch khám', 404);
    }

    if (booking.patientId !== patientId) {
      throw new AppError('Bạn không có quyền xác nhận lịch khám này', 403);
    }

    if (booking.statusId !== 'S9') {
      throw new AppError('Lịch khám không ở trạng thái chờ xác nhận', 400);
    }

    const latestReschedule = await BookingReschedule.findOne({
      where: { bookingId },
      order: [['createdAt', 'DESC']],
      transaction: t,
    });

    const payment = await Payment.findOne({ where: { bookingId }, transaction: t });

    if (latestReschedule) {
      await latestReschedule.update({ status: 'PATIENT_CONFIRMED' }, { transaction: t });
    }

    // Nếu bác sĩ mới rẻ hơn và bệnh nhân đã thanh toán, hoàn chênh lệch
    if (latestReschedule && latestReschedule.priceDiff < 0 && payment && payment.paymentStatus === 'P_PAID') {
      const refundAmount = Math.abs(latestReschedule.priceDiff);
      await Payment.create(
        {
          bookingId,
          patientId,
          amount: refundAmount,
          paymentMethod: payment.paymentMethod,
          paymentStatus: 'P_REFUNDED',
          refundStatus: 'REF_DONE',
          refundAt: new Date(),
          metadata: JSON.stringify({
            type: 'RESCHEDULE_PRICE_DIFF_REFUND',
            rescheduleId: latestReschedule.id,
            note: 'Hoàn chênh lệch giá khi đổi bác sĩ do bác sĩ hủy lịch',
          }),
        },
        { transaction: t }
      );
    }

    await booking.update({ statusId: 'S2' }, { transaction: t });

    await t.commit();
    return { booking };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const patientDeclineReschedule = async (bookingId, patientId) => {
  const t = await sequelize.transaction();

  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [{ model: User, as: 'doctor', attributes: ['id', 'firstName', 'lastName', 'email'] }],
      transaction: t,
    });
    if (!booking) {
      throw new AppError('Không tìm thấy lịch khám', 404);
    }

    if (booking.patientId !== patientId) {
      throw new AppError('Bạn không có quyền từ chối lịch khám này', 403);
    }

    if (booking.statusId !== 'S9') {
      throw new AppError('Lịch khám không ở trạng thái chờ xác nhận', 400);
    }

    const latestReschedule = await BookingReschedule.findOne({
      where: { bookingId, status: 'PENDING' },
      order: [['createdAt', 'DESC']],
      transaction: t,
    });
    if (latestReschedule) {
      await latestReschedule.update({ status: 'REJECTED' }, { transaction: t });
    }

    await booking.update({ statusId: 'S8' }, { transaction: t });

    await t.commit();

    try {
      const doctorEmail = booking.doctor?.email;
      if (doctorEmail) {
        await emailService.sendDoctorNewBookingEmail({
          doctorEmail,
          doctorName: `${booking.doctor?.firstName || ''} ${booking.doctor?.lastName || ''}`.trim(),
          patientName: booking.patientName || `${booking.patient?.firstName || ''} ${booking.patient?.lastName || ''}`.trim(),
          patientPhone: booking.patientPhone || 'Chưa cập nhật',
          clinicName: 'Healthcare Clinic',
          date: booking.date,
          time: booking.timeType,
          bookingCode: booking.bookingCode,
        });
      }
    } catch (emailError) {
      console.error('Error sending decline-reschedule email to doctor:', emailError);
    }

    return { booking, reschedule: latestReschedule };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const requestReschedule = async ({ bookingId, patientId, newDoctorId, newDate, newTimeType, reason, paymentMethod = 'PM_COD' }) => {
  const t = await sequelize.transaction();

  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [{ model: Payment, as: 'payment' }],
      transaction: t,
    });

    if (!booking) {
      throw new AppError('Không tìm thấy lịch khám', 404);
    }

    if (booking.patientId !== patientId) {
      throw new AppError('Bạn không có quyền yêu cầu đổi bác sĩ cho lịch khám này', 403);
    }

    if (booking.statusId !== 'S2') {
      throw new AppError('Chỉ có thể yêu cầu đổi bác sĩ khi lịch khám đã được xác nhận', 400);
    }

    const payment = booking.payment;
    if (payment && payment.paymentMethod === 'PM_VNPAY' && payment.paymentStatus !== 'P_PAID') {
      throw new AppError('Bạn cần hoàn tất thanh toán VNPay trước khi yêu cầu đổi bác sĩ', 400);
    }

    const patientPayments = await Payment.findAll({
      where: { patientId: booking.patientId },
      transaction: t,
    });
    const unpaidReschedulePayment = patientPayments.find((p) => {
      try {
        const metadata = JSON.parse(p.metadata || '{}');
        return (
          metadata.bookingId === booking.id &&
          p.paymentStatus === 'P_PENDING'
        );
      } catch (err) {
        return false;
      }
    });
    if (unpaidReschedulePayment) {
      throw new AppError('Bạn cần hoàn tất thanh toán chênh lệch lần đổi bác sĩ trước trước khi yêu cầu đổi tiếp', 400);
    }

    const pendingReschedule = await BookingReschedule.findOne({
      where: { bookingId, status: 'PENDING', requester: 'PATIENT' },
      transaction: t,
    });
    if (pendingReschedule) {
      throw new AppError('Bạn đã có yêu cầu đổi bác sĩ đang chờ xử lý. Vui lòng chờ admin duyệt hoặc hủy trước khi yêu cầu tiếp.', 400);
    }

    const newDoctor = await User.findByPk(newDoctorId, { transaction: t });
    if (!newDoctor || newDoctor.roleId !== 'R2' || newDoctor.status !== 'ACTIVE') {
      throw new AppError('Bác sĩ mới không hợp lệ', 400);
    }

    const [oldDoctorRelations, newDoctorRelations] = await Promise.all([
      Doctor_Clinic_Specialty.findAll({
        where: { doctorId: booking.doctorId, clinicId: booking.clinicId },
        transaction: t,
      }),
      Doctor_Clinic_Specialty.findAll({
        where: { doctorId: newDoctorId, clinicId: booking.clinicId },
        transaction: t,
      }),
    ]);

    if (newDoctorRelations.length === 0) {
      throw new AppError('Bác sĩ mới không thuộc phòng khám này', 400);
    }

    const oldSpecialtyIds = new Set(oldDoctorRelations.map((r) => r.specialtyId));
    const hasMatchingSpecialty = newDoctorRelations.some((r) => oldSpecialtyIds.has(r.specialtyId));
    if (!hasMatchingSpecialty) {
      throw new AppError('Bác sĩ mới không có chuyên khoa phù hợp', 400);
    }

    if (Number(newDoctorId) === Number(booking.doctorId) && newDate === booking.date && newTimeType === booking.timeType) {
      throw new AppError('Lịch mới phải khác lịch hiện tại', 400);
    }

    const newSchedule = await Schedule.findOne({
      where: { doctorId: newDoctorId, clinicId: booking.clinicId, date: newDate, timeType: newTimeType },
      transaction: t,
    });

    if (!newSchedule) {
      throw new AppError('Không tìm thấy lịch khám cho bác sĩ đã chọn', 404);
    }

    if (newSchedule.status !== 'AVAILABLE' || newSchedule.currentNumber >= newSchedule.maxNumber) {
      throw new AppError('Khung giờ đã chọn đã đầy hoặc không khả dụng', 400);
    }

    const paidPayment = booking.payment && booking.payment.paymentStatus === 'P_PAID' ? booking.payment : null;
    const oldPrice = paidPayment ? parseFloat(paidPayment.amount) : await getDoctorPrice(booking.doctorId);
    const newPrice = await getDoctorPrice(newDoctorId);
    const priceDiff = newPrice - oldPrice;

    await BookingReschedule.create(
      {
        bookingId,
        oldDoctorId: booking.doctorId,
        newDoctorId,
        oldDate: booking.date,
        newDate,
        oldTimeType: booking.timeType,
        newTimeType,
        reason,
        changedBy: patientId,
        requester: 'PATIENT',
        status: 'PENDING',
        paymentMethod,
        oldPrice,
        newPrice,
        priceDiff,
      },
      { transaction: t }
    );

    await t.commit();
    return { booking, priceDiff };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const approveRescheduleRequest = async ({ rescheduleId, adminId }) => {
  const t = await sequelize.transaction();

  try {
    const reschedule = await BookingReschedule.findByPk(rescheduleId, {
      include: [{ model: Booking, as: 'booking' }],
      transaction: t,
    });

    if (!reschedule) {
      throw new AppError('Không tìm thấy yêu cầu đổi bác sĩ', 404);
    }

    if (reschedule.status !== 'PENDING' || reschedule.requester !== 'PATIENT') {
      throw new AppError('Yêu cầu đổi bác sĩ không hợp lệ hoặc đã được xử lý', 400);
    }

    const booking = reschedule.booking;
    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    const newSchedule = await Schedule.findOne({
      where: {
        doctorId: reschedule.newDoctorId,
        clinicId: booking.clinicId,
        date: reschedule.newDate,
        timeType: reschedule.newTimeType,
      },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!newSchedule || newSchedule.status !== 'AVAILABLE' || newSchedule.currentNumber >= newSchedule.maxNumber) {
      throw new AppError('Khung giờ đã chọn không còn khả dụng', 400);
    }

    const oldSchedule = await Schedule.findOne({
      where: {
        doctorId: booking.doctorId,
        clinicId: booking.clinicId,
        date: booking.date,
        timeType: booking.timeType,
      },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (oldSchedule && oldSchedule.currentNumber > 0) {
      await oldSchedule.decrement('currentNumber', { transaction: t });
      await oldSchedule.reload({ transaction: t });
      if (!oldSchedule.isLocked && oldSchedule.currentNumber < oldSchedule.maxNumber && oldSchedule.status === 'FULL') {
        await oldSchedule.update({ status: 'AVAILABLE' }, { transaction: t });
      }
    }

    await newSchedule.increment('currentNumber', { transaction: t });
    await newSchedule.reload({ transaction: t });
    if (newSchedule.currentNumber >= newSchedule.maxNumber) {
      await newSchedule.update({ status: 'FULL' }, { transaction: t });
    }

    await booking.update(
      {
        doctorId: reschedule.newDoctorId,
        date: reschedule.newDate,
        timeType: reschedule.newTimeType,
      },
      { transaction: t }
    );

    // Nếu bác sĩ mới đắt hơn, tạo payment chờ thanh toán chênh lệch
    let diffPayment = null;
    if (reschedule.priceDiff > 0) {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);
      diffPayment = await Payment.create(
        {
          bookingId: null,
          patientId: booking.patientId,
          amount: reschedule.priceDiff,
          paymentMethod: reschedule.paymentMethod || 'PM_COD',
          paymentStatus: 'P_PENDING',
          expiresAt,
          metadata: JSON.stringify({
            type: 'RESCHEDULE_PRICE_DIFF_PAYMENT',
            rescheduleId: reschedule.id,
            bookingId: booking.id,
            bookingCode: booking.bookingCode,
            note: 'Thanh toán chênh lệch giá khi đổi bác sĩ theo yêu cầu bệnh nhân',
          }),
        },
        { transaction: t }
      );
    }

    await reschedule.update(
      {
        status: 'ADMIN_APPROVED',
        changedBy: adminId,
      },
      { transaction: t }
    );

    await t.commit();

    setImmediate(async () => {
      try {
        const bookingWithDetails = await Booking.findByPk(booking.id, {
          include: [
            { model: User, as: 'patient' },
            { model: User, as: 'doctor' },
            { model: Clinic, as: 'clinic' },
            { model: Payment, as: 'payment' },
          ],
        });

        const oldDoctor = await User.findByPk(reschedule.oldDoctorId);
        const timeAllcode = await Allcode.findOne({ where: { keyMap: reschedule.newTimeType, type: 'TIME' } });

        const emailRecipient = bookingWithDetails.patientRelationship === 'SELF'
          ? bookingWithDetails.patient?.email
          : bookingWithDetails.patientEmail;
        const nameRecipient = bookingWithDetails.patientRelationship === 'SELF'
          ? `${bookingWithDetails.patient?.firstName || ''} ${bookingWithDetails.patient?.lastName || ''}`.trim()
          : bookingWithDetails.patientName;

        await emailService.sendBookingRescheduledToPatient({
          patientEmail: emailRecipient,
          patientName: nameRecipient,
          doctorName: `${bookingWithDetails.doctor?.firstName || ''} ${bookingWithDetails.doctor?.lastName || ''}`.trim(),
          oldDoctorName: `${oldDoctor?.firstName || ''} ${oldDoctor?.lastName || ''}`.trim(),
          clinicName: bookingWithDetails.clinic?.name || 'Healthcare Clinic',
          date: reschedule.newDate,
          time: timeAllcode?.valueVi || reschedule.newTimeType,
          bookingCode: bookingWithDetails.bookingCode,
          reason: reschedule.reason,
        });

        if (reschedule.priceDiff > 0) {
          await emailService.sendBookingReschedulePaymentRequired({
            patientEmail: emailRecipient,
            patientName: nameRecipient,
            amount: reschedule.priceDiff.toLocaleString('vi-VN') + ' VNĐ',
            bookingCode: bookingWithDetails.bookingCode,
          });
        }

        await emailService.sendDoctorNewBookingEmail({
          doctorEmail: bookingWithDetails.doctor?.email,
          doctorName: `${bookingWithDetails.doctor?.firstName || ''} ${bookingWithDetails.doctor?.lastName || ''}`.trim(),
          patientName: nameRecipient,
          patientPhone: bookingWithDetails.patientPhone || bookingWithDetails.patient?.phoneNumber || 'Chưa cập nhật',
          date: reschedule.newDate,
          time: timeAllcode?.valueVi || reschedule.newTimeType,
          clinicName: bookingWithDetails.clinic?.name || 'Healthcare Clinic',
          bookingCode: bookingWithDetails.bookingCode,
        });
      } catch (emailError) {
        console.error('Error sending reschedule notification emails:', emailError);
      }
    });

    return { booking, diffPayment };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const getRescheduleRequests = async ({ status, requester } = {}) => {
  const where = {};
  if (status) where.status = status;
  if (requester) where.requester = requester;

  const reschedules = await BookingReschedule.findAll({
    where,
    include: [
      { model: Booking, as: 'booking', include: [{ model: User, as: 'patient' }, { model: Clinic, as: 'clinic' }] },
      { model: User, as: 'oldDoctor' },
      { model: User, as: 'newDoctor' },
      { model: User, as: 'changedByUser' },
    ],
    order: [['createdAt', 'DESC']],
  });

  const patientIds = [...new Set(reschedules.map((r) => r.booking?.patientId).filter(Boolean))];
  if (patientIds.length > 0) {
    const payments = await Payment.findAll({
      where: { patientId: { [Op.in]: patientIds } },
      raw: true,
    });
    reschedules.forEach((rs) => {
      const payment = payments.find((p) => {
        try {
          const metadata = JSON.parse(p.metadata || '{}');
          return metadata.rescheduleId === rs.id;
        } catch (err) {
          return false;
        }
      });
      if (payment) {
        rs.setDataValue('payment', payment);
      }
    });
  }

  return { reschedules };
};

const rejectRescheduleRequest = async ({ rescheduleId, adminId, rejectReason }) => {
  const t = await sequelize.transaction();

  try {
    const reschedule = await BookingReschedule.findByPk(rescheduleId, {
      include: [{ model: Booking, as: 'booking' }],
      transaction: t,
    });

    if (!reschedule) {
      throw new AppError('Không tìm thấy yêu cầu đổi bác sĩ', 404);
    }

    if (reschedule.status !== 'PENDING' || reschedule.requester !== 'PATIENT') {
      throw new AppError('Yêu cầu đổi bác sĩ không hợp lệ hoặc đã được xử lý', 400);
    }

    await reschedule.update(
      {
        status: 'REJECTED',
        changedBy: adminId,
        reason: `${reschedule.reason || ''}\nLý do từ chối: ${rejectReason || ''}`.trim(),
      },
      { transaction: t }
    );

    await t.commit();
    return { reschedule };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const getCandidateTimeTypesForReschedule = async (currentTimeType) => {
  const timeCodes = await Allcode.findAll({
    where: { type: 'TIME' },
    attributes: ['keyMap', 'valueEn', 'valueVi'],
    raw: true,
  });

  const currentCode = timeCodes.find((c) => c.keyMap === currentTimeType);
  if (!currentCode) return [];

  const shiftOrder = { MORNING: 1, AFTERNOON: 2, EVENING: 3 };
  const sorted = timeCodes
    .map((c) => ({
      ...c,
      num: parseInt(c.keyMap.replace(/^T/i, ''), 10) || 0,
      shiftRank: shiftOrder[c.valueEn] || 99,
    }))
    .sort((a, b) => a.shiftRank - b.shiftRank || a.num - b.num);

  const currentIndex = sorted.findIndex((c) => c.keyMap === currentTimeType);
  return sorted.slice(currentIndex + 1).map((c) => c.keyMap);
};

const proposeNextSlot = async (bookingId, userId, proposedTimeType) => {
  const t = await sequelize.transaction();
  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [
        { model: User, as: 'patient', attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'] },
        { model: User, as: 'doctor', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: Clinic, as: 'clinic', attributes: ['id', 'name'] },
      ],
      transaction: t,
    });

    if (!booking) {
      throw new AppError('Không tìm thấy lịch hẹn', 404);
    }

    if (!['S2', 'S7', 'S8'].includes(booking.statusId)) {
      throw new AppError('Chỉ được đề xuất chuyển khung khi lịch đang hoạt động', 400);
    }

    const allowedTimeTypes = await getCandidateTimeTypesForReschedule(booking.timeType);
    if (!allowedTimeTypes.includes(proposedTimeType)) {
      throw new AppError('Khung giờ đề xuất không hợp lệ hoặc đã qua giờ khám hiện tại', 400);
    }

    const newScheduleWhere = {
      doctorId: booking.doctorId,
      date: booking.date,
      timeType: proposedTimeType,
    };
    if (booking.clinicId) newScheduleWhere.clinicId = booking.clinicId;

    const newSchedule = await Schedule.findOne({
      where: newScheduleWhere,
      transaction: t,
    });

    if (!newSchedule || newSchedule.currentNumber >= newSchedule.maxNumber) {
      throw new AppError('Khung giờ đề xuất đã đầy hoặc không khả dụng', 400);
    }

    const oldTimeType = booking.timeType;

    const reschedule = await BookingReschedule.create(
      {
        bookingId: booking.id,
        oldDoctorId: booking.doctorId,
        newDoctorId: booking.doctorId,
        oldDate: booking.date,
        newDate: booking.date,
        oldTimeType,
        newTimeType: proposedTimeType,
        reason: 'Bác sĩ đề xuất chuyển sang giờ khám khác do không đủ thời gian khám!',
        changedBy: userId,
        requester: 'DOCTOR_CANCELLATION',
        status: 'PENDING',
        oldPrice: 0,
        newPrice: 0,
        priceDiff: 0,
      },
      { transaction: t }
    );

    await booking.update({ statusId: 'S9' }, { transaction: t });

    const timeAllcode = await Allcode.findOne({
      where: { keyMap: proposedTimeType, type: 'TIME' },
      transaction: t,
    });

    await t.commit();

    try {
      const patientEmail = booking.patientEmail || booking.patient?.email;
      const doctorName = `${booking.doctor?.firstName || ''} ${booking.doctor?.lastName || ''}`.trim();
      if (patientEmail) {
        await emailService.sendBookingRescheduledToPatient({
          patientEmail,
          patientName: booking.patientName || `${booking.patient?.firstName || ''} ${booking.patient?.lastName || ''}`.trim(),
          oldDoctorName: doctorName,
          doctorName,
          clinicName: booking.clinic?.name || 'Healthcare Clinic',
          date: booking.date,
          time: timeAllcode?.valueVi || proposedTimeType,
          reason: 'Bác sĩ đề xuất chuyển sang khung sau do hết thời gian khám. Vui lòng xác nhận hoặc từ chối.',
          bookingCode: booking.bookingCode,
        });
      }
    } catch (emailError) {
      console.error('Error sending propose-next-slot email:', emailError);
    }

    return { booking, reschedule, proposedTimeType, timeLabel: timeAllcode?.valueVi };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const patientConfirmNextSlot = async (bookingId, patientId) => {
  const t = await sequelize.transaction();
  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [
        { model: User, as: 'patient', attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'] },
        { model: User, as: 'doctor', attributes: ['id', 'firstName', 'lastName', 'email'] },
        { model: Clinic, as: 'clinic', attributes: ['id', 'name'] },
      ],
      transaction: t,
    });

    if (!booking) {
      throw new AppError('Không tìm thấy lịch hẹn', 404);
    }

    if (booking.patientId !== patientId) {
      throw new AppError('Bạn không có quyền xác nhận lịch khám này', 403);
    }

    if (booking.statusId !== 'S9') {
      throw new AppError('Lịch khám không ở trạng thái chờ xác nhận', 400);
    }

    const latestReschedule = await BookingReschedule.findOne({
      where: { bookingId, status: 'PENDING' },
      order: [['createdAt', 'DESC']],
      transaction: t,
    });

    if (!latestReschedule) {
      throw new AppError('Không tìm thấy đề xuất chuyển khung giờ', 404);
    }

    const newTimeType = latestReschedule.newTimeType;
    const oldTimeType = latestReschedule.oldTimeType;

    const oldScheduleWhere = {
      doctorId: booking.doctorId,
      date: booking.date,
      timeType: oldTimeType,
    };
    if (booking.clinicId) oldScheduleWhere.clinicId = booking.clinicId;

    const newScheduleWhere = {
      doctorId: booking.doctorId,
      date: booking.date,
      timeType: newTimeType,
    };
    if (booking.clinicId) newScheduleWhere.clinicId = booking.clinicId;

    const oldSchedule = await Schedule.findOne({ where: oldScheduleWhere, transaction: t });
    if (oldSchedule && oldSchedule.currentNumber > 0) {
      await oldSchedule.update({ currentNumber: oldSchedule.currentNumber - 1 }, { transaction: t });
    }

    const newSchedule = await Schedule.findOne({ where: newScheduleWhere, transaction: t });
    if (newSchedule) {
      await newSchedule.update({ currentNumber: newSchedule.currentNumber + 1 }, { transaction: t });
    }

    await booking.update({ timeType: newTimeType, statusId: 'S2' }, { transaction: t });
    await latestReschedule.update({ status: 'PATIENT_CONFIRMED' }, { transaction: t });

    const timeAllcode = await Allcode.findOne({
      where: { keyMap: newTimeType, type: 'TIME' },
      transaction: t,
    });

    await t.commit();

    try {
      const doctorEmail = booking.doctor?.email;
      if (doctorEmail) {
        await emailService.sendDoctorNewBookingEmail({
          doctorEmail,
          doctorName: `${booking.doctor?.firstName || ''} ${booking.doctor?.lastName || ''}`.trim(),
          patientName: booking.patientName || `${booking.patient?.firstName || ''} ${booking.patient?.lastName || ''}`.trim(),
          patientPhone: booking.patientPhone || booking.patient?.phoneNumber || 'Chưa cập nhật',
          clinicName: booking.clinic?.name || 'Healthcare Clinic',
          date: booking.date,
          time: timeAllcode?.valueVi || newTimeType,
          bookingCode: booking.bookingCode,
        });
      }
    } catch (emailError) {
      console.error('Error sending confirm-next-slot email to doctor:', emailError);
    }

    return { booking, reschedule: latestReschedule, newTimeType, timeLabel: timeAllcode?.valueVi };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const patientDeclineNextSlot = async (bookingId, patientId, rejectReason) => {
  const t = await sequelize.transaction();
  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [
        { model: User, as: 'doctor', attributes: ['id', 'firstName', 'lastName', 'email'] },
      ],
      transaction: t,
    });

    if (!booking) {
      throw new AppError('Không tìm thấy lịch hẹn', 404);
    }

    if (booking.patientId !== patientId) {
      throw new AppError('Bạn không có quyền từ chối lịch khám này', 403);
    }

    if (booking.statusId !== 'S9') {
      throw new AppError('Lịch khám không ở trạng thái chờ xác nhận', 400);
    }

    const latestReschedule = await BookingReschedule.findOne({
      where: { bookingId, status: 'PENDING' },
      order: [['createdAt', 'DESC']],
      transaction: t,
    });

    if (!latestReschedule) {
      throw new AppError('Không tìm thấy đề xuất chuyển khung giờ', 404);
    }

    await latestReschedule.update(
      {
        status: 'REJECTED',
        reason: `${latestReschedule.reason || ''}\nLý do từ chối từ bệnh nhân: ${rejectReason || ''}`.trim(),
      },
      { transaction: t }
    );

    await booking.update({ statusId: 'S8' }, { transaction: t });

    await t.commit();

    try {
      const doctorEmail = booking.doctor?.email;
      if (doctorEmail) {
        await emailService.sendDoctorNewBookingEmail({
          doctorEmail,
          doctorName: `${booking.doctor?.firstName || ''} ${booking.doctor?.lastName || ''}`.trim(),
          patientName: booking.patientName || `${booking.patient?.firstName || ''} ${booking.patient?.lastName || ''}`.trim(),
          patientPhone: booking.patientPhone || 'Chưa cập nhật',
          clinicName: 'Healthcare Clinic',
          date: booking.date,
          time: booking.timeType,
          bookingCode: booking.bookingCode,
        });
      }
    } catch (emailError) {
      console.error('Error sending decline-next-slot email to doctor:', emailError);
    }

    return { booking, reschedule: latestReschedule };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const requestAdminForSlot = async (bookingId, userId, reason) => {
  const t = await sequelize.transaction();
  try {
    const booking = await Booking.findByPk(bookingId, {
      include: [
        { model: User, as: 'patient', attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'] },
        { model: User, as: 'doctor', attributes: ['id', 'firstName', 'lastName', 'email'] },
      ],
      transaction: t,
    });

    if (!booking) {
      throw new AppError('Không tìm thấy lịch hẹn', 404);
    }

    if (!['S2', 'S7', 'S8'].includes(booking.statusId)) {
      throw new AppError('Chỉ được yêu cầu admin hỗ trợ khi lịch đang chờ xử lý', 400);
    }

    const latestPending = await BookingReschedule.findOne({
      where: { bookingId, status: 'PENDING' },
      transaction: t,
    });
    if (latestPending) {
      throw new AppError('Đã có yêu cầu đang chờ xử lý cho lịch khám này', 400);
    }

    const reschedule = await BookingReschedule.create(
      {
        bookingId: booking.id,
        oldDoctorId: booking.doctorId,
        newDoctorId: booking.doctorId,
        oldDate: booking.date,
        newDate: booking.date,
        oldTimeType: booking.timeType,
        newTimeType: booking.timeType,
        reason: reason || 'Yêu cầu admin hỗ trợ đổi lịch do không tìm được slot phù hợp',
        changedBy: userId,
        requester: 'ADMIN',
        status: 'PENDING',
        oldPrice: 0,
        newPrice: 0,
        priceDiff: 0,
      },
      { transaction: t }
    );

    await booking.update({ statusId: 'S8' }, { transaction: t });

    await t.commit();

    try {
      const adminUsers = await User.findAll({
        where: { roleId: 'R1' },
        attributes: ['email'],
      });
      for (const admin of adminUsers) {
        if (admin.email) {
          console.log(`[Admin Help Request] Notify admin ${admin.email}: Booking ${booking.bookingCode} needs slot assistance. Reason: ${reschedule.reason}`);
        }
      }
    } catch (emailError) {
      console.error('Error finding admins for help request:', emailError);
    }

    return { booking, reschedule };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const getAvailableNextSlots = async (bookingId) => {
  const booking = await Booking.findByPk(bookingId);
  if (!booking) {
    throw new AppError('Không tìm thấy lịch hẹn', 404);
  }

  if (!['S2', 'S7', 'S8'].includes(booking.statusId)) {
    throw new AppError('Chỉ được xem khung giờ khi lịch đang hoạt động', 400);
  }

  const timeCodes = await Allcode.findAll({
    where: { type: 'TIME' },
    attributes: ['keyMap', 'valueEn', 'valueVi'],
    raw: true,
  });

  const currentCode = timeCodes.find((c) => c.keyMap === booking.timeType);
  const currentShift = currentCode?.valueEn;

  const nextTimeTypes = await getCandidateTimeTypesForReschedule(booking.timeType);
  const schedules = await Schedule.findAll({
    where: {
      doctorId: booking.doctorId,
      date: booking.date,
      timeType: { [Op.in]: nextTimeTypes },
      ...(booking.clinicId ? { clinicId: booking.clinicId } : {}),
    },
  });

  const nextTimeCodes = timeCodes.filter((c) => nextTimeTypes.includes(c.keyMap));

  return nextTimeTypes
    .map((timeType) => {
      const schedule = schedules.find((s) => s.timeType === timeType);
      const timeCode = nextTimeCodes.find((c) => c.keyMap === timeType);
      return {
        timeType,
        timeLabel: timeCode?.valueVi || timeType,
        shift: timeCode?.valueEn || 'UNKNOWN',
        isSameShift: timeCode?.valueEn === currentShift,
        available: schedule ? schedule.maxNumber - schedule.currentNumber : 0,
        maxNumber: schedule?.maxNumber || 0,
      };
    })
    .filter((slot) => slot.available > 0);
};

module.exports = {
  createBooking,
  getBookingsByPatient,
  getBookingsByDoctor,
  getBookingsBySchedule,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  getAllBookings,
  adminCancelBooking,
  adminPaymentFailed,
  doctorCancelBooking,
  createReexamination,
  releaseSchedule,
  createBookingFromPayment,
  adminRescheduleDoctor,
  patientConfirmReschedule,
  patientDeclineReschedule,
  requestReschedule,
  approveRescheduleRequest,
  rejectRescheduleRequest,
  getRescheduleRequests,
  getAvailableNextSlots,
  proposeNextSlot,
  patientConfirmNextSlot,
  patientDeclineNextSlot,
  requestAdminForSlot,
};
