const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const userService = require('../services/user.service');

const getMe = catchAsync(async (req, res) => {
  sendResponse(res, 200, true, 'User retrieved successfully', {
    user: req.user,
  });
});

const getUserById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const user = await userService.getUserById(id);
  sendResponse(res, 200, true, 'User retrieved successfully', { user });
});

const updateUser = catchAsync(async (req, res) => {
  const { id } = req.params;
  const user = await userService.updateUser(id, req.body, req.user.id);
  sendResponse(res, 200, true, 'User updated successfully', { user });
});

const changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const result = await userService.changePassword(req.user.id, currentPassword, newPassword);
  sendResponse(res, 200, true, result.message, null);
});

const getAllDoctors = catchAsync(async (req, res) => {
  const doctors = await userService.getAllDoctors();
  sendResponse(res, 200, true, 'Doctors retrieved successfully', { doctors });
});

const getDoctorById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const doctor = await userService.getDoctorById(id);
  sendResponse(res, 200, true, 'Doctor retrieved successfully', { doctor });
});

module.exports = {
  getMe,
  getUserById,
  updateUser,
  changePassword,
  getAllDoctors,
  getDoctorById,
};
