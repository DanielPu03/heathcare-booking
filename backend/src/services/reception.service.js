const { Op } = require('sequelize');
const AppError = require('../utils/AppError');
const {
  Clinic,
  User,
  Schedule,
  Booking,
  Payment,
  Specialty,
  Doctor_Clinic_Specialty,
  Allcode,
} = require('../models');

const getClinics = async () => {
  return Clinic.findAll({
    attributes: ['id', 'name', 'address', 'description'],
    order: [['name', 'ASC']],
  });
};

const getClinicById = async (clinicId) => {
  const clinic = await Clinic.findByPk(clinicId, {
    include: [
      {
        model: User,
        as: 'clinicDoctors',
        attributes: ['id', 'firstName', 'lastName', 'image'],
        through: { attributes: [] },
      },
    ],
  });
  if (!clinic) {
    const AppError = require('../utils/AppError');
    throw new AppError('Clinic not found', 404);
  }
  return clinic;
};

const getDoctors = async (clinicId) => {
  const doctors = await User.findAll({
    where: { roleId: 'R2', status: 'ACTIVE' },
    attributes: ['id', 'firstName', 'lastName', 'email', 'phonenumber', 'image'],
    include: [
      {
        model: Clinic,
        as: 'clinics',
        where: { id: clinicId },
        attributes: ['id', 'name'],
        through: { attributes: [] },
        required: true,
      },
      {
        model: Specialty,
        as: 'specialties',
        attributes: ['id', 'name'],
        through: { attributes: [] },
      },
      {
        model: require('../models').Doctor_Infor,
        as: 'doctorInfor',
      },
      {
        model: Doctor_Clinic_Specialty,
        as: 'doctorRelations',
        where: { clinicId: Number(clinicId) },
        attributes: ['clinicId', 'roomNumber'],
        required: false,
      },
    ],
  });
  return doctors;
};

const getDashboard = async (clinicId, date) => {
  const targetDate = date || new Date().toISOString().split('T')[0];

  const [doctors, totalBookings, confirmedBookings, pendingBookings] = await Promise.all([
    User.count({
      include: [
        {
          model: Clinic,
          as: 'clinics',
          where: { id: clinicId },
          through: { attributes: [] },
          required: true,
        },
      ],
      where: { roleId: 'R2', status: 'ACTIVE' },
    }),
    Booking.count({
      where: { clinicId, date: targetDate },
    }),
    Booking.count({
      where: { clinicId, date: targetDate, statusId: 'S2' },
    }),
    Booking.count({
      where: { clinicId, date: targetDate, statusId: 'S1' },
    }),
  ]);

  return {
    date: targetDate,
    totalDoctors: doctors,
    totalBookings,
    confirmedBookings,
    pendingBookings,
  };
};

const getSchedules = async (clinicId, { date, doctorId, specialtyId } = {}) => {
  const whereClause = { clinicId };
  if (date) whereClause.date = date;
  if (doctorId) whereClause.doctorId = Number(doctorId);

  const include = [
    {
      model: User,
      as: 'scheduleDoctor',
      attributes: ['id', 'firstName', 'lastName', 'image'],
      include: [
        {
          model: Specialty,
          as: 'specialties',
          attributes: ['id', 'name'],
          through: { attributes: [] },
        },
      ],
    },
    {
      model: Clinic,
      as: 'clinic',
      attributes: ['id', 'name'],
    },
  ];

  const schedules = await Schedule.findAll({
    where: whereClause,
    include,
    order: [['date', 'ASC'], ['timeType', 'ASC']],
  });

  let result = schedules;
  if (specialtyId) {
    result = schedules.filter((s) =>
      s.scheduleDoctor?.specialties?.some((sp) => Number(sp.id) === Number(specialtyId))
    );
  }

  return result;
};

const getBookings = async (clinicId, { date, q, status, limit = 50, offset = 0 } = {}) => {
  const whereClause = { clinicId };
  if (date) whereClause.date = date;
  if (status) whereClause.statusId = status;

  if (q && q.trim()) {
    const search = q.trim();
    whereClause[Op.or] = [
      { bookingCode: { [Op.like]: `%${search}%` } },
      { patientName: { [Op.like]: `%${search}%` } },
      { patientPhone: { [Op.like]: `%${search}%` } },
      { patientEmail: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows: bookings } = await Booking.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName'],
      },
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'phoneNumber'],
      },
      {
        model: Clinic,
        as: 'clinic',
        attributes: ['id', 'name', 'address'],
      },
      {
        model: Payment,
        as: 'payment',
        attributes: ['id', 'paymentStatus', 'paymentMethod', 'amount', 'refundStatus'],
      },
    ],
    order: [['createdAt', 'DESC']],
    limit: Number(limit),
    offset: Number(offset),
  });

  return { count, bookings };
};

const getBookingById = async (clinicId, bookingId) => {
  const booking = await Booking.findOne({
    where: { id: bookingId, clinicId },
    include: [
      { model: User, as: 'doctor', attributes: ['id', 'firstName', 'lastName'] },
      { model: User, as: 'patient', attributes: ['id', 'firstName', 'lastName', 'phoneNumber'] },
      { model: Clinic, as: 'clinic', attributes: ['id', 'name', 'address'] },
      { model: Payment, as: 'payment', attributes: ['id', 'paymentStatus', 'paymentMethod', 'amount'] },
    ],
  });

  if (!booking) {
    const AppError = require('../utils/AppError');
    throw new AppError('Booking not found', 404);
  }
  return booking;
};

const getShiftTimes = async () => {
  const allcodes = await Allcode.findAll({
    where: { type: 'TIME' },
    attributes: ['keyMap', 'valueEn', 'valueVi'],
    order: [['keyMap', 'ASC']],
  });

  const timeShifts = {};
  allcodes.forEach((code) => {
    const shiftKey = code.valueEn;
    if (!timeShifts[shiftKey]) {
      timeShifts[shiftKey] = [];
    }
    timeShifts[shiftKey].push(code.keyMap);
  });

  return timeShifts;
};

const getSpecialties = async (clinicId) => {
  const rows = await Doctor_Clinic_Specialty.findAll({
    where: { clinicId },
    include: [
      {
        model: Specialty,
        as: 'specialty',
        attributes: ['id', 'name'],
      },
    ],
  });

  const specialtiesMap = new Map();
  rows.forEach((row) => {
    const sp = row.specialty;
    if (sp && !specialtiesMap.has(sp.id)) {
      specialtiesMap.set(sp.id, sp);
    }
  });

  return Array.from(specialtiesMap.values());
};

const confirmCashPayment = async (bookingId, receptionistId) => {
  const t = await require('../config/database').sequelize.transaction();
  try {
    const booking = await Booking.findByPk(bookingId, { transaction: t });
    if (!booking) throw new AppError('Không tìm thấy lịch khám', 404);

    const payment = await Payment.findOne({
      where: { bookingId, paymentMethod: 'PM_COD', paymentStatus: 'P_PENDING' },
      transaction: t,
    });
    if (!payment) throw new AppError('Không tìm thấy khoản thanh toán COD chờ xác nhận', 404);

    await payment.update(
      { paymentStatus: 'P_PAID', paidAt: new Date() },
      { transaction: t }
    );

    await t.commit();
    return { payment, booking };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const requestRefund = async (bookingId, receptionistId, reason) => {
  const t = await require('../config/database').sequelize.transaction();
  try {
    const booking = await Booking.findByPk(bookingId, { transaction: t });
    if (!booking) throw new AppError('Không tìm thấy lịch khám', 404);

    if (!['S4', 'S6', 'S8', 'S9'].includes(booking.statusId)) {
      throw new AppError('Chỉ được đề xuất hoàn tiền khi lịch đã hủy hoặc chờ xử lý', 400);
    }

    const payment = await Payment.findOne({
      where: { bookingId, paymentStatus: 'P_PAID' },
      order: [['createdAt', 'DESC']],
      transaction: t,
    });
    if (!payment) throw new AppError('Không tìm thấy khoản thanh toán đã thanh toán', 404);

    if (payment.refundStatus && payment.refundStatus !== 'REF_NONE') {
      throw new AppError('Khoản thanh toán này đã có yêu cầu hoàn tiền', 400);
    }

    await payment.update(
      {
        paymentStatus: 'P_REFUND_PENDING',
        refundStatus: 'REF_PENDING',
      },
      { transaction: t }
    );

    await t.commit();
    return { payment, booking };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const confirmCashRefund = async (bookingId, receptionistId) => {
  const t = await require('../config/database').sequelize.transaction();
  try {
    const booking = await Booking.findByPk(bookingId, { transaction: t });
    if (!booking) throw new AppError('Không tìm thấy lịch khám', 404);

    const payment = await Payment.findOne({
      where: { bookingId, paymentMethod: 'PM_COD', paymentStatus: 'P_REFUND_PENDING' },
      transaction: t,
    });
    if (!payment) throw new AppError('Không tìm thấy khoản hoàn tiền COD chờ xác nhận', 404);

    await payment.update(
      {
        paymentStatus: 'P_REFUNDED',
        refundStatus: 'REF_DONE',
        refundAt: new Date(),
      },
      { transaction: t }
    );

    await t.commit();
    return { payment, booking };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

module.exports = {
  getClinics,
  getClinicById,
  getDoctors,
  getDashboard,
  getSchedules,
  getBookings,
  getBookingById,
  getShiftTimes,
  getSpecialties,
  confirmCashPayment,
  requestRefund,
  confirmCashRefund,
};