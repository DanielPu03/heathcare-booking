const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const clinicService = require('../services/clinic.service');

const getAllClinics = catchAsync(async (req, res) => {
  const clinics = await clinicService.getAllClinics();
  sendResponse(res, 200, true, 'Clinics retrieved successfully', { clinics });
});

const getClinicById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const clinic = await clinicService.getClinicById(id);
  sendResponse(res, 200, true, 'Clinic retrieved successfully', { clinic });
});

const createClinic = catchAsync(async (req, res) => {
  const clinic = await clinicService.createClinic(req.body);
  sendResponse(res, 201, true, 'Clinic created successfully', { clinic });
});

const updateClinic = catchAsync(async (req, res) => {
  const { id } = req.params;
  const clinic = await clinicService.updateClinic(id, req.body);
  sendResponse(res, 200, true, 'Clinic updated successfully', { clinic });
});

const deleteClinic = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await clinicService.deleteClinic(id);
  sendResponse(res, 200, true, result.message, null);
});

module.exports = {
  getAllClinics,
  getClinicById,
  createClinic,
  updateClinic,
  deleteClinic,
};
