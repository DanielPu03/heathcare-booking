const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const historyService = require('../services/history.service');

const getHistoriesByPatientId = catchAsync(async (req, res) => {
  const { patientId } = req.params;
  const histories = await historyService.getHistoriesByPatientId(patientId);
  sendResponse(res, 200, true, 'Histories retrieved successfully', { histories });
});

const getHistoriesByDoctorId = catchAsync(async (req, res) => {
  const { doctorId } = req.params;
  const histories = await historyService.getHistoriesByDoctorId(doctorId);
  sendResponse(res, 200, true, 'Histories retrieved successfully', { histories });
});

const getHistoryByBookingId = catchAsync(async (req, res) => {
  const { bookingId } = req.params;
  const history = await historyService.getHistoryByBookingId(bookingId);
  sendResponse(res, 200, true, 'History retrieved successfully', { history });
});

const getHistoryById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const history = await historyService.getHistoryById(id);
  sendResponse(res, 200, true, 'History retrieved successfully', { history });
});

const createHistory = catchAsync(async (req, res) => {
  const history = await historyService.createHistory(req.body);
  sendResponse(res, 201, true, 'History created successfully', { history });
});

const updateHistory = catchAsync(async (req, res) => {
  const { id } = req.params;
  const history = await historyService.updateHistory(id, req.body);
  sendResponse(res, 200, true, 'History updated successfully', { history });
});

const deleteHistory = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await historyService.deleteHistory(id);
  sendResponse(res, 200, true, result.message, null);
});

module.exports = {
  getHistoriesByPatientId,
  getHistoriesByDoctorId,
  getHistoryByBookingId,
  getHistoryById,
  createHistory,
  updateHistory,
  deleteHistory,
};
