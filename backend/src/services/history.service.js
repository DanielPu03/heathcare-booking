const { History, User, Booking, Prescription, Doctor_Infor, Specialty, Clinic, Payment, Allcode } = require('../models');
const AppError = require('../utils/AppError');

const getHistoriesByPatientId = async (patientId) => {
  const histories = await History.findAll({
    where: { patientId },
    include: [
      {
        model: User,
        as: 'historyDoctor',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
      },
      {
        model: Booking,
        as: 'booking',
        attributes: ['id', 'date', 'timeType', 'statusId', 'reason'],
      },
      {
        model: Prescription,
        as: 'prescription',
      },
    ],
    order: [['createdAt', 'DESC']],
  });
  return histories;
};

const getHistoriesByDoctorId = async (doctorId) => {
  const histories = await History.findAll({
    where: { doctorId },
    include: [
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'],
      },
      {
        model: User,
        as: 'historyDoctor',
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
        model: Booking,
        as: 'booking',
        attributes: ['id', 'date', 'timeType', 'statusId', 'reason', 'bookingCode', 'token'],
        include: [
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
      },
      {
        model: Prescription,
        as: 'prescription',
      },
      {
        model: History,
        as: 'parentHistory',
        include: [
          {
            model: User,
            as: 'patient',
            attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'],
          },
          {
            model: User,
            as: 'historyDoctor',
            attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
          },
          {
            model: Prescription,
            as: 'prescription',
          },
        ],
      },
    ],
    order: [['createdAt', 'DESC']],
  });
  return histories;
};

const getHistoryById = async (id) => {
  const history = await History.findByPk(id, {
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
        model: Booking,
        as: 'booking',
        attributes: ['id', 'date', 'timeType', 'statusId'],
      },
      {
        model: Prescription,
        as: 'prescription',
      },
    ],
  });

  if (!history) {
    throw new AppError('History not found', 404);
  }

  return history;
};

const getHistoryByBookingId = async (bookingId) => {
  const history = await History.findOne({
    where: { bookingId },
    include: [
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'],
      },
      {
        model: User,
        as: 'historyDoctor',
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
        model: Booking,
        as: 'booking',
        attributes: ['id', 'date', 'timeType', 'statusId', 'reason'],
        include: [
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
      },
      {
        model: Prescription,
        as: 'prescription',
      },
      {
        model: History,
        as: 'parentHistory',
        include: [
          {
            model: User,
            as: 'patient',
            attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'gender'],
          },
          {
            model: User,
            as: 'historyDoctor',
            attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
          },
          {
            model: Prescription,
            as: 'prescription',
          },
        ],
      },
    ],
  });

  if (history) {
    return history.toJSON();
  }

  return history;
};

const createHistory = async (historyData) => {
  const { patientId, doctorId, bookingId, description, files, reexaminationDate, signature } = historyData;

  // Auto-link to previous history if this is a re-examination booking
  let parentHistoryId = null;
  const booking = await Booking.findByPk(bookingId);
  if (booking && booking.isReexamination && booking.parentBookingId) {
    const parentHistory = await History.findOne({
      where: { bookingId: booking.parentBookingId },
    });
    if (parentHistory) {
      parentHistoryId = parentHistory.id;
    }
  }

  const history = await History.create({
    patientId,
    doctorId,
    bookingId,
    description,
    files,
    reexaminationDate,
    parentHistoryId,
    signature,
  });

  return history;
};

const updateHistory = async (id, updateData) => {
  const history = await History.findByPk(id);
  if (!history) {
    throw new AppError('History not found', 404);
  }

  await history.update(updateData);
  return history;
};

const deleteHistory = async (id) => {
  const history = await History.findByPk(id);
  if (!history) {
    throw new AppError('History not found', 404);
  }

  await history.destroy();
  return { message: 'History deleted successfully' };
};

module.exports = {
  getHistoriesByPatientId,
  getHistoriesByDoctorId,
  getHistoryById,
  getHistoryByBookingId,
  createHistory,
  updateHistory,
  deleteHistory,
};
