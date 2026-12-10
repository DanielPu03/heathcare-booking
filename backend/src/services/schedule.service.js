const { Schedule, Booking, User, Doctor_Clinic_Specialty, Allcode } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');
const AppError = require('../utils/AppError');

let TIME_SLOTS = {};

const loadTimeSlots = async () => {
  try {
    const codes = await Allcode.findAll({ where: { type: 'TIME' } });
    codes.forEach((code) => {
      TIME_SLOTS[code.keyMap] = code.valueVi;
    });
  } catch (error) {
    console.error('Error loading time slots from Allcode:', error);
  }
};

const getSlotStartTime = (timeType) => TIME_SLOTS[timeType]?.split(' - ')[0];

const isPastSchedule = (date, timeType) => {
  const slotStart = getSlotStartTime(timeType);
  if (slotStart) {
    return new Date(`${date}T${slotStart}`) < new Date();
  }
  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return date < todayString;
};

const calculateScheduleStatus = (schedule) => {
  if (isPastSchedule(schedule.date, schedule.timeType)) {
    return 'EXPIRED';
  }
  if (schedule.isLocked) {
    return 'LOCKED';
  }
  if (schedule.currentNumber >= schedule.maxNumber) {
    return 'FULL';
  }
  return 'AVAILABLE';
};

const updateScheduleStatus = async (schedule) => {
  const status = calculateScheduleStatus(schedule);
  if (schedule.status !== status) {
    await schedule.update({ status });
  }
  return status;
};

const refreshScheduleStatuses = async (schedules) => {
  return Promise.all(
    schedules.map(async (schedule) => {
      const status = calculateScheduleStatus(schedule);
      if (schedule.status !== status) {
        await schedule.update({ status });
      }
      return schedule;
    })
  );
};

const getAvailableSchedulesByDoctorAndDate = async (doctorId, date, clinicId) => {
  const whereClause = {};

  if (doctorId) {
    whereClause.doctorId = Number(doctorId);
  }

  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  if (date) {
    whereClause.date = date;
  } else {
    whereClause.date = { [Op.gte]: todayString };
  }

  // If clinicId is provided, filter by it
  if (clinicId) {
    whereClause.clinicId = Number(clinicId);
  }

  const schedules = await Schedule.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'scheduleDoctor',
        attributes: ['id', 'firstName', 'lastName'],
      },
      {
        model: require('../models').Clinic,
        as: 'clinic',
        attributes: ['id', 'name', 'address'],
      },
    ],
    order: [['date', 'ASC'], ['timeType', 'ASC']],
  });

  await refreshScheduleStatuses(schedules);
  return schedules.filter((s) => s.status === 'AVAILABLE' && s.currentNumber < s.maxNumber);
};

const getSchedulesByDoctorAndDate = async (currentUser, filters = {}) => {
  const { doctorId, date, clinicId, specialtyId } = filters;
  const whereClause = {};

  // Doctors can only view their own schedules
  if (currentUser.roleId === 'R2') {
    whereClause.doctorId = Number(currentUser.id);
  } else if (doctorId) {
    whereClause.doctorId = Number(doctorId);
  }

  if (date) {
    whereClause.date = date;
  }

  // Filter by clinic or specialty: find m atching doctorIds
  let doctorIdFilter = null;
  if (clinicId || specialtyId) {
    const dcsWhere = {};
    if (clinicId) dcsWhere.clinicId = Number(clinicId);
    if (specialtyId) dcsWhere.specialtyId = Number(specialtyId);

    const doctorClinicSpecialties = await Doctor_Clinic_Specialty.findAll({
      where: dcsWhere,
      attributes: ['doctorId'],
    });

    const matchedDoctorIds = doctorClinicSpecialties.map((dcs) => dcs.doctorId);

    if (matchedDoctorIds.length === 0) {
      return [];
    }

    doctorIdFilter = matchedDoctorIds;
  }

  if (doctorIdFilter) {
    if (whereClause.doctorId) {
      whereClause.doctorId = { [Op.in]: [whereClause.doctorId].filter((id) => doctorIdFilter.includes(id)) };
    } else {
      whereClause.doctorId = { [Op.in]: doctorIdFilter };
    }
  }

  const schedules = await Schedule.findAll({
    where: whereClause,
    include: [
      {
        model: User,
        as: 'scheduleDoctor',
        attributes: ['id', 'firstName', 'lastName'],
      },
      {
        model: require('../models').Clinic,
        as: 'clinic',
        attributes: ['id', 'name', 'address'],
      },
    ],
    order: [['date', 'ASC'], ['timeType', 'ASC']],
  });

  await refreshScheduleStatuses(schedules);
  return schedules;
};

const createSchedule = async (currentUser, scheduleData) => {
  let { doctorId, clinicId, date, timeType, maxNumber } = scheduleData;

  if (currentUser.roleId === 'R2') {
    doctorId = currentUser.id;
  }

  if (!doctorId) {
    throw new AppError('Doctor ID is required', 400);
  }

  if (isPastSchedule(date, timeType)) {
    throw new AppError('Không thể tạo lịch cho khung giờ đã qua', 400);
  }

  // Check if doctor already has a schedule at the same date and time across all clinics
  const existingSchedule = await Schedule.findOne({
    where: { doctorId, date, timeType },
  });

  if (existingSchedule) {
    throw new AppError('Bác sĩ đã có lịch làm việc vào khung giờ này tại phòng khám khác', 400);
  }

  const status = 'AVAILABLE';
  const schedule = await Schedule.create({
    doctorId,
    clinicId,
    date,
    timeType,
    maxNumber: maxNumber || 10,
    currentNumber: 0,
    isLocked: false,
    status,
  });

  return schedule;
};

const bulkCreateSchedules = async (currentUser, doctorId, date, timeTypes, maxNumber, clinicId) => {
  if (currentUser.roleId === 'R2') {
    doctorId = currentUser.id;
  }

  if (!doctorId) {
    throw new AppError('Doctor ID is required', 400);
  }

  const schedules = [];

  for (const timeType of timeTypes) {
    if (isPastSchedule(date, timeType)) {
      continue;
    }
    const existingSchedule = await Schedule.findOne({
      where: { doctorId, date, timeType },
    });

    if (!existingSchedule) {
      schedules.push({
        doctorId,
        clinicId,
        date,
        timeType,
        maxNumber: maxNumber || 10,
        currentNumber: 0,
        isLocked: false,
        status: 'AVAILABLE',
      });
    }
  }

  if (schedules.length > 0) {
    await Schedule.bulkCreate(schedules);
  }

  return schedules;
};

const updateSchedule = async (currentUser, id, updateData) => {
  const schedule = await Schedule.findByPk(id);
  if (!schedule) {
    throw new AppError('Schedule not found', 404);
  }

  if (currentUser.roleId === 'R2' && schedule.doctorId !== currentUser.id) {
    throw new AppError('You can only update your own schedules', 403);
  }

  const today = new Date();
  const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (schedule.date < todayString) {
    throw new AppError('Không thể cập nhật lịch của ngày đã qua', 400);
  }

  // Cannot update if there are bookings and trying to reduce capacity below current bookings
  if (updateData.maxNumber !== undefined && updateData.maxNumber < schedule.currentNumber) {
    throw new AppError('Max number cannot be less than current bookings', 400);
  }

  const allowedFields = {};
  if (updateData.maxNumber !== undefined) allowedFields.maxNumber = updateData.maxNumber;
  if (updateData.timeType !== undefined) allowedFields.timeType = updateData.timeType;
  if (updateData.isLocked !== undefined) allowedFields.isLocked = updateData.isLocked;

  await schedule.update(allowedFields);
  await updateScheduleStatus(schedule);
  return schedule;
};

const createSchedulesByShift = async (currentUser, { doctorId, clinicId, date, slots }) => {
  let finalDoctorId = doctorId;
  if (currentUser.roleId === 'R2') {
    finalDoctorId = currentUser.id;
  }

  if (!finalDoctorId) {
    throw new AppError('Doctor ID is required', 400);
  }
  if (!clinicId) {
    throw new AppError('Clinic ID is required', 400);
  }
  if (!date) {
    throw new AppError('Date is required', 400);
  }
  if (!Array.isArray(slots) || slots.length === 0) {
    throw new AppError('At least one slot is required', 400);
  }

  const validSlots = [];

  for (const slot of slots) {
    const { timeType, maxNumber } = slot;
    if (!timeType) continue;

    if (isPastSchedule(date, timeType)) {
      continue;
    }

    const existingSchedule = await Schedule.findOne({
      where: { doctorId: finalDoctorId, date, timeType },
    });

    if (existingSchedule) {
      continue;
    }

    validSlots.push({
      doctorId: finalDoctorId,
      clinicId,
      date,
      timeType,
      maxNumber: Number(maxNumber) || 10,
      currentNumber: 0,
      isLocked: false,
      status: 'AVAILABLE',
    });
  }

  if (validSlots.length === 0) {
    throw new AppError('Không có khung giờ nào hợp lệ để tạo (có thể đã tồn tại hoặc đã qua)', 400);
  }

  const created = await Schedule.bulkCreate(validSlots);
  return created;
};

const deleteSchedule = async (currentUser, id) => {
  const schedule = await Schedule.findByPk(id);
  if (!schedule) {
    throw new AppError('Schedule not found', 404);
  }

  if (currentUser.roleId === 'R2' && schedule.doctorId !== currentUser.id) {
    throw new AppError('You can only delete your own schedules', 403);
  }

  if (schedule.currentNumber > 0) {
    throw new AppError('Không thể xóa lịch làm việc đã có lịch khám!', 400);
  }

  await schedule.destroy();
  return { message: 'Schedule deleted successfully' };
};

module.exports = {
  getSchedulesByDoctorAndDate,
  getAvailableSchedulesByDoctorAndDate,
  createSchedule,
  bulkCreateSchedules,
  createSchedulesByShift,
  updateSchedule,
  deleteSchedule,
  loadTimeSlots,
  isPastSchedule,
};
