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

module.exports = {
  getAllcodesByType,
  getAllcodeByKeyMap,
};
