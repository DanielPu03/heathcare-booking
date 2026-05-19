const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const scheduleService = require('../services/schedule.service');

const getSchedulesByDoctorAndDate = catchAsync(async (req, res) => {
  const { doctorId, date } = req.query;
  const schedules = await scheduleService.getSchedulesByDoctorAndDate(doctorId, date);
  sendResponse(res, 200, true, 'Schedules retrieved successfully', { schedules });
});

const createSchedule = catchAsync(async (req, res) => {
  const schedule = await scheduleService.createSchedule(req.body);
  sendResponse(res, 201, true, 'Schedule created successfully', { schedule });
});

const bulkCreateSchedules = catchAsync(async (req, res) => {
  const { doctorId, date, timeType, maxNumber } = req.body;
  const schedules = await scheduleService.bulkCreateSchedules(doctorId, date, timeType, maxNumber);
  sendResponse(res, 201, true, 'Schedules created successfully', { schedules });
});

const deleteSchedule = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await scheduleService.deleteSchedule(id);
  sendResponse(res, 200, true, result.message, null);
});

module.exports = {
  getSchedulesByDoctorAndDate,
  createSchedule,
  bulkCreateSchedules,
  deleteSchedule,
};
