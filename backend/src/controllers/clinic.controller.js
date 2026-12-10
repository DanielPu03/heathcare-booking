const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const clinicService = require('../services/clinic.service');
const { Markdown } = require('../models');

const getAllClinics = catchAsync(async (req, res) => {
  const { includeDeleted } = req.query;
  const clinics = await clinicService.getAllClinics({ includeDeleted: includeDeleted === 'true' });
  sendResponse(res, 200, true, 'Clinics retrieved successfully', { clinics });
});

const getClinicById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const clinic = await clinicService.getClinicById(id);

  // Manually fetch markdown
  const markdowns = await Markdown.findAll({
    where: { clinicId: id },
  });

  const clinicData = clinic.toJSON();
  clinicData.markdowns = markdowns;

  sendResponse(res, 200, true, 'Clinic retrieved successfully', { clinic: clinicData });
});

const createClinic = catchAsync(async (req, res) => {
  const clinic = await clinicService.createClinic(req.body);
  sendResponse(res, 201, true, 'Clinic created successfully', { clinic });
});

const updateClinic = catchAsync(async (req, res) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  
  // If file uploaded, use Cloudinary URL
  if (req.file && req.file.path) {
    updateData.image = req.file.path;
  }
  
  const clinic = await clinicService.updateClinic(id, updateData);
  sendResponse(res, 200, true, 'Clinic updated successfully', { clinic });
});

const deleteClinic = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await clinicService.deleteClinic(id);
  sendResponse(res, 200, true, result.message, null);
});

const restoreClinic = catchAsync(async (req, res) => {
  const { id } = req.params;
  const clinic = await clinicService.restoreClinic(id);
  sendResponse(res, 200, true, 'Clinic restored successfully', { clinic });
});

module.exports = {
  getAllClinics,
  getClinicById,
  createClinic,
  updateClinic,
  deleteClinic,
  restoreClinic,
};
