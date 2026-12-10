const clinicScheduleService = require('../services/clinicSchedule.service');
const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');

const getClinicSchedules = catchAsync(async (req, res) => {
  const { clinicId } = req.params;
  const schedules = await clinicScheduleService.getClinicSchedules(clinicId);
  sendResponse(res, 200, true, 'Clinic schedules retrieved successfully', { schedules });
});

const upsertClinicSchedules = catchAsync(async (req, res) => {
  const { clinicId } = req.params;
  const { schedules } = req.body;
  
  if (!Array.isArray(schedules)) {
    return sendResponse(res, 400, false, 'schedules must be an array');
  }
  
  const result = await clinicScheduleService.upsertClinicSchedules(clinicId, schedules);
  sendResponse(res, 200, true, 'Clinic schedules updated successfully', { schedules: result });
});

const deleteClinicSchedules = catchAsync(async (req, res) => {
  const { clinicId } = req.params;
  const result = await clinicScheduleService.deleteClinicSchedules(clinicId);
  sendResponse(res, 200, true, result.message, null);
});

module.exports = {
  getClinicSchedules,
  upsertClinicSchedules,
  deleteClinicSchedules,
};
