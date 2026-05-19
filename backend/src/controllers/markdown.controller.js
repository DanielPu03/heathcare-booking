const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const markdownService = require('../services/markdown.service');

const getMarkdownByDoctorId = catchAsync(async (req, res) => {
  const { doctorId } = req.params;
  const markdown = await markdownService.getMarkdownByDoctorId(doctorId);
  sendResponse(res, 200, true, 'Markdown retrieved successfully', { markdown });
});

const getMarkdownByClinicId = catchAsync(async (req, res) => {
  const { clinicId } = req.params;
  const markdown = await markdownService.getMarkdownByClinicId(clinicId);
  sendResponse(res, 200, true, 'Markdown retrieved successfully', { markdown });
});

const getMarkdownBySpecialtyId = catchAsync(async (req, res) => {
  const { specialtyId } = req.params;
  const markdown = await markdownService.getMarkdownBySpecialtyId(specialtyId);
  sendResponse(res, 200, true, 'Markdown retrieved successfully', { markdown });
});

const createMarkdown = catchAsync(async (req, res) => {
  const markdown = await markdownService.createMarkdown(req.body);
  sendResponse(res, 201, true, 'Markdown created successfully', { markdown });
});

const updateMarkdown = catchAsync(async (req, res) => {
  const { id } = req.params;
  const markdown = await markdownService.updateMarkdown(id, req.body);
  sendResponse(res, 200, true, 'Markdown updated successfully', { markdown });
});

const deleteMarkdown = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await markdownService.deleteMarkdown(id);
  sendResponse(res, 200, true, result.message, null);
});

module.exports = {
  getMarkdownByDoctorId,
  getMarkdownByClinicId,
  getMarkdownBySpecialtyId,
  createMarkdown,
  updateMarkdown,
  deleteMarkdown,
};
