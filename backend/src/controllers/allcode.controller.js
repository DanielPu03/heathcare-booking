const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const allcodeService = require('../services/allcode.service');

const getAllcodesByType = catchAsync(async (req, res) => {
  const { type } = req.query;
  const allcodes = await allcodeService.getAllcodesByType(type);
  sendResponse(res, 200, true, 'Allcodes retrieved successfully', { allcodes });
});

const getAllcodeByKeyMap = catchAsync(async (req, res) => {
  const { keyMap } = req.params;
  const allcode = await allcodeService.getAllcodeByKeyMap(keyMap);
  sendResponse(res, 200, true, 'Allcode retrieved successfully', { allcode });
});

const createAllcode = catchAsync(async (req, res) => {
  const allcode = await allcodeService.createAllcode(req.body);
  sendResponse(res, 201, true, 'Allcode created successfully', { allcode });
});

const updateAllcode = catchAsync(async (req, res) => {
  const { id } = req.params;
  const allcode = await allcodeService.updateAllcode(id, req.body);
  sendResponse(res, 200, true, 'Allcode updated successfully', { allcode });
});

const deleteAllcode = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await allcodeService.deleteAllcode(id);
  sendResponse(res, 200, true, result.message, null);
});

module.exports = {
  getAllcodesByType,
  getAllcodeByKeyMap,
  createAllcode,
  updateAllcode,
  deleteAllcode,
};
