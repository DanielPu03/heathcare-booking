const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const doctorInforService = require('../services/doctorInfor.service');

const createDoctor = catchAsync(async (req, res) => {
  const result = await doctorInforService.createDoctor(req.body);
  sendResponse(res, 201, true, 'Doctor created successfully', result);
});

const getAllDoctors = catchAsync(async (req, res) => {
  const doctors = await doctorInforService.getAllDoctors();
  sendResponse(res, 200, true, 'All doctors retrieved successfully', { doctors });
});

const getDoctorInforByDoctorId = catchAsync(async (req, res) => {
  const { doctorId } = req.params;
  const doctorInfor = await doctorInforService.getDoctorInforByDoctorId(doctorId);
  sendResponse(res, 200, true, 'Doctor information retrieved successfully', { doctorInfor });
});

const createDoctorInfor = catchAsync(async (req, res) => {
  const doctorInfor = await doctorInforService.createDoctorInfor(req.body);
  sendResponse(res, 201, true, 'Doctor information created successfully', { doctorInfor });
});

const updateDoctorInfor = catchAsync(async (req, res) => {
  const { doctorId } = req.params;
  const doctorInfor = await doctorInforService.updateDoctorInfor(doctorId, req.body);
  sendResponse(res, 200, true, 'Doctor information updated successfully', { doctorInfor });
});

const incrementDoctorCount = catchAsync(async (req, res) => {
  const { doctorId } = req.params;
  const doctorInfor = await doctorInforService.incrementDoctorCount(doctorId);
  sendResponse(res, 200, true, 'Doctor count incremented successfully', { doctorInfor });
});

module.exports = {
  createDoctor,
  getAllDoctors,
  getDoctorInforByDoctorId,
  createDoctorInfor,
  updateDoctorInfor,
  incrementDoctorCount,
};
