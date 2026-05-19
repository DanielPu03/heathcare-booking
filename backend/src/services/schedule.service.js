const { Schedule } = require('../models');
const { sequelize } = require('../config/database');
const AppError = require('../utils/AppError');

const getSchedulesByDoctorAndDate = async (doctorId, date) => {
  const schedules = await Schedule.findAll({
    where: { doctorId, date },
    order: [['timeType', 'ASC']],
  });
  return schedules;
};

const createSchedule = async (scheduleData) => {
  const { doctorId, date, timeType, maxNumber } = scheduleData;

  const existingSchedule = await Schedule.findOne({
    where: { doctorId, date, timeType },
  });

  if (existingSchedule) {
    throw new AppError('Schedule already exists for this doctor, date, and time', 400);
  }

  const schedule = await Schedule.create({
    doctorId,
    date,
    timeType,
    maxNumber: maxNumber || 10,
    currentNumber: 0,
  });

  return schedule;
};

const bulkCreateSchedules = async (doctorId, date, timeTypes, maxNumber) => {
  const schedules = [];

  for (const timeType of timeTypes) {
    const existingSchedule = await Schedule.findOne({
      where: { doctorId, date, timeType },
    });

    if (!existingSchedule) {
      schedules.push({
        doctorId,
        date,
        timeType,
        maxNumber: maxNumber || 10,
        currentNumber: 0,
      });
    }
  }

  if (schedules.length > 0) {
    await Schedule.bulkCreate(schedules);
  }

  return schedules;
};

const deleteSchedule = async (id) => {
  const schedule = await Schedule.findByPk(id);
  if (!schedule) {
    throw new AppError('Schedule not found', 404);
  }

  if (schedule.currentNumber > 0) {
    throw new AppError('Cannot delete schedule with existing bookings', 400);
  }

  await schedule.destroy();
  return { message: 'Schedule deleted successfully' };
};

module.exports = {
  getSchedulesByDoctorAndDate,
  createSchedule,
  bulkCreateSchedules,
  deleteSchedule,
};
