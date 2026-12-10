const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const specialtyService = require('../services/specialty.service');
const { Markdown } = require('../models');
const { uploadFromUrl } = require('../config/cloudinary');

const getAllSpecialties = catchAsync(async (req, res) => {
  const { includeDeleted } = req.query;
  const specialties = await specialtyService.getAllSpecialties({ includeDeleted: includeDeleted === 'true' });
  sendResponse(res, 200, true, 'Specialties retrieved successfully', { specialties });
});

const getSpecialtyById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const specialty = await specialtyService.getSpecialtyById(id);

  // Manually fetch markdown
  const markdowns = await Markdown.findAll({
    where: { specialtyId: id },
  });

  const specialtyData = specialty.toJSON();
  specialtyData.markdowns = markdowns;

  sendResponse(res, 200, true, 'Specialty retrieved successfully', { specialty: specialtyData });
});

const createSpecialty = catchAsync(async (req, res) => {
  const createData = { ...req.body };
  
  if (req.body.image && !req.body.image.startsWith('https://res.cloudinary.com')) {
    try {
      const cloudinaryUrl = await uploadFromUrl(req.body.image);
      createData.image = cloudinaryUrl;
    } catch (error) {
      createData.image = req.body.image;
    }
  }
  
  const specialty = await specialtyService.createSpecialty(createData);
  sendResponse(res, 201, true, 'Specialty created successfully', { specialty });
});

const updateSpecialty = catchAsync(async (req, res) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  
  if (req.file && req.file.path) {
    updateData.image = req.file.path;
  } else if (req.body.image && !req.body.image.startsWith('https://res.cloudinary.com')) {
    try {
      const cloudinaryUrl = await uploadFromUrl(req.body.image);
      updateData.image = cloudinaryUrl;
    } catch (error) {
      updateData.image = req.body.image;
    }
  }
  
  const specialty = await specialtyService.updateSpecialty(id, updateData);
  sendResponse(res, 200, true, 'Specialty updated successfully', { specialty });
});

const deleteSpecialty = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await specialtyService.deleteSpecialty(id);
  sendResponse(res, 200, true, result.message, null);
});

const restoreSpecialty = catchAsync(async (req, res) => {
  const { id } = req.params;
  const specialty = await specialtyService.restoreSpecialty(id);
  sendResponse(res, 200, true, 'Specialty restored successfully', { specialty });
});

module.exports = {
  getAllSpecialties,
  getSpecialtyById,
  createSpecialty,
  updateSpecialty,
  deleteSpecialty,
  restoreSpecialty,
};
