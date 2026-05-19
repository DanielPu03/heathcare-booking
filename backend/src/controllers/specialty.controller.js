const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const specialtyService = require('../services/specialty.service');

const getAllSpecialties = catchAsync(async (req, res) => {
  const specialties = await specialtyService.getAllSpecialties();
  sendResponse(res, 200, true, 'Specialties retrieved successfully', { specialties });
});

const getSpecialtyById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const specialty = await specialtyService.getSpecialtyById(id);
  sendResponse(res, 200, true, 'Specialty retrieved successfully', { specialty });
});

const createSpecialty = catchAsync(async (req, res) => {
  const specialty = await specialtyService.createSpecialty(req.body);
  sendResponse(res, 201, true, 'Specialty created successfully', { specialty });
});

const updateSpecialty = catchAsync(async (req, res) => {
  const { id } = req.params;
  const specialty = await specialtyService.updateSpecialty(id, req.body);
  sendResponse(res, 200, true, 'Specialty updated successfully', { specialty });
});

const deleteSpecialty = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await specialtyService.deleteSpecialty(id);
  sendResponse(res, 200, true, result.message, null);
});

module.exports = {
  getAllSpecialties,
  getSpecialtyById,
  createSpecialty,
  updateSpecialty,
  deleteSpecialty,
};
