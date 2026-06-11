const { History, User, Booking } = require('../models');
const AppError = require('../utils/AppError');

const getHistoriesByPatientId = async (patientId) => {
  const histories = await History.findAll({
    where: { patientId },
    include: [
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
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber'],
      },
      {
        model: Booking,
        as: 'booking',
        attributes: ['id', 'date', 'timeType', 'statusId'],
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
    ],
  });

  if (!history) {
    throw new AppError('History not found', 404);
  }

  return history;
};

const createHistory = async (historyData) => {
  const { patientId, doctorId, bookingId, description, files } = historyData;

  const history = await History.create({
    patientId,
    doctorId,
    bookingId,
    description,
    files,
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
  createHistory,
  updateHistory,
  deleteHistory,
};
