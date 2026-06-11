const { Booking, Schedule, Payment, User, Doctor_Infor } = require('../models');
const { sequelize } = require('../config/database');
const AppError = require('../utils/AppError');
const crypto = require('crypto');
const emailService = require('./email.service');
const { Allcode } = require('../models');

const generateToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

const createBooking = async (bookingData) => {
  const { patientId, doctorId, date, timeType, reason } = bookingData;

  const t = await sequelize.transaction();

  try {
    const schedule = await Schedule.findOne({
      where: { doctorId, date, timeType },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!schedule) {
      await t.rollback();
      throw new AppError('Schedule not found', 404);
    }

    if (schedule.currentNumber >= schedule.maxNumber) {
      await t.rollback();
      throw new AppError('Schedule is fully booked', 400);
    }

    await schedule.increment('currentNumber', { transaction: t });

    const token = generateToken();

    const booking = await Booking.create(
      {
        patientId,
        doctorId,
        date,
        timeType,
        statusId: 'S1',
        reason,
        token,
      },
      { transaction: t }
    );

    const payment = await Payment.create(
      {
        bookingId: booking.id,
        patientId,
        amount: 0,
        paymentMethod: 'PM_COD',
        paymentStatus: 'P_PENDING',
        refundStatus: 'REF_NONE',
      },
      { transaction: t }
    );

    await t.commit();

    // Send confirmation email
    try {
      const patient = await User.findByPk(patientId);
      const doctor = await User.findByPk(doctorId);
      const doctorInfor = await Doctor_Infor.findOne({ where: { doctorId } });
      const timeAllcode = await Allcode.findOne({ where: { keyMap: timeType, type: 'TIME' } });

      await emailService.sendBookingConfirmation({
        patientEmail: patient.email,
        patientName: `${patient.firstName} ${patient.lastName}`,
        doctorName: `${doctor.firstName} ${doctor.lastName}`,
        clinicName: doctorInfor?.nameClinic || 'Healthcare Clinic',
        date,
        time: timeAllcode?.valueVi || timeType,
        token,
      });
    } catch (emailError) {
      console.error('Error sending booking confirmation email:', emailError);
      // Don't throw error, booking is already created
    }

    return { booking, payment };
  } catch (error) {
    await t.rollback();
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
      },
      {
        model: Payment,
        as: 'payment',
      },
    ],
    order: [['createdAt', 'DESC']],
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
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
      },
      {
        model: Payment,
        as: 'payment',
      },
    ],
    order: [['date', 'DESC'], ['timeType', 'ASC']],
  });
  return bookings;
};

const getBookingById = async (id) => {
  const booking = await Booking.findByPk(id, {
    include: [
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
      },
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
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

  await booking.update({ statusId });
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

  if (booking.statusId === 'S3' || booking.statusId === 'S4') {
    throw new AppError('Cannot cancel completed or cancelled booking', 400);
  }

  const t = await sequelize.transaction();

  try {
    await booking.update({ statusId: 'S4' }, { transaction: t });

    const schedule = await Schedule.findOne({
      where: { doctorId: booking.doctorId, date: booking.date, timeType: booking.timeType },
      transaction: t,
    });

    if (schedule && schedule.currentNumber > 0) {
      await schedule.decrement('currentNumber', { transaction: t });
    }

    await t.commit();

    // Send cancellation email
    try {
      const patient = await User.findByPk(patientId);
      const doctor = await User.findByPk(booking.doctorId);
      const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

      await emailService.sendBookingCancellation({
        patientEmail: patient.email,
        patientName: `${patient.firstName} ${patient.lastName}`,
        doctorName: `${doctor.firstName} ${doctor.lastName}`,
        date: booking.date,
        time: timeAllcode?.valueVi || booking.timeType,
      });
    } catch (emailError) {
      console.error('Error sending booking cancellation email:', emailError);
      // Don't throw error, booking is already cancelled
    }

    return { message: 'Booking cancelled successfully' };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

module.exports = {
  createBooking,
  getBookingsByPatient,
  getBookingsByDoctor,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
};
