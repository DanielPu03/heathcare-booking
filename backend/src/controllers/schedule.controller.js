const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const scheduleService = require('../services/schedule.service');

const getSchedulesByDoctorAndDate = catchAsync(async (req, res) => {
  const { doctorId, date, clinicId, specialtyId, available } = req.query;

  if (available === 'true') {
    const schedules = await scheduleService.getAvailableSchedulesByDoctorAndDate(doctorId, date, clinicId);
    sendResponse(res, 200, true, 'Available schedules retrieved successfully', { schedules });
    return;
  }

  if (!req.user) {
    sendResponse(res, 401, false, 'You are not logged in! Please log in to get access.');
    return;
  }

  const schedules = await scheduleService.getSchedulesByDoctorAndDate(req.user, { doctorId, date, clinicId, specialtyId });
  sendResponse(res, 200, true, 'Schedules retrieved successfully', { schedules });
});

const createSchedule = catchAsync(async (req, res) => {
  const schedule = await scheduleService.createSchedule(req.user, req.body);
  sendResponse(res, 201, true, 'Tạo ca khám thành công', { schedule });
});

const bulkCreateSchedules = catchAsync(async (req, res) => {
  const { doctorId, date, timeType, maxNumber, clinicId } = req.body;
  const schedules = await scheduleService.bulkCreateSchedules(req.user, doctorId, date, timeType, maxNumber, clinicId);
  sendResponse(res, 201, true, 'Schedules created successfully', { schedules });
});

const createSchedulesByShift = catchAsync(async (req, res) => {
  const schedules = await scheduleService.createSchedulesByShift(req.user, req.body);
  sendResponse(res, 201, true, 'Tạo ca khám thành công', { schedules });
});

const updateSchedule = catchAsync(async (req, res) => {
  const { id } = req.params;
  const schedule = await scheduleService.updateSchedule(req.user, id, req.body);
  sendResponse(res, 200, true, 'Cập nhật ca khám thành công', { schedule });
});

const deleteSchedule = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await scheduleService.deleteSchedule(req.user, id);
  sendResponse(res, 200, true, result.message, null);
});

module.exports = {
  getSchedulesByDoctorAndDate,
  createSchedule,
  bulkCreateSchedules,
  createSchedulesByShift,
  updateSchedule,
  deleteSchedule,
};
