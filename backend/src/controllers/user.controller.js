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

const createUser = catchAsync(async (req, res) => {
  const userData = { ...req.body };
  if (req.file && req.file.path) {
    userData.image = req.file.path;
  }
  const user = await userService.createUser(userData);
  sendResponse(res, 201, true, 'User created successfully', { user });
});

const updateUser = catchAsync(async (req, res) => {
  const { id } = req.params;
  const updateData = { ...req.body };
  
  if (req.file && req.file.path) {
    updateData.image = req.file.path;
  }
  
  const user = await userService.updateUser(id, updateData, req.user.id);
  sendResponse(res, 200, true, 'User updated successfully', { user });
});

const changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const result = await userService.changePassword(req.user.id, currentPassword, newPassword);
  sendResponse(res, 200, true, result.message, null);
});

const getAllDoctors = catchAsync(async (req, res) => {
  const { includeDeletedClinic } = req.query;
  const doctors = await userService.getAllDoctors({ includeDeletedClinic: includeDeletedClinic === 'true' });
  sendResponse(res, 200, true, 'Doctors retrieved successfully', { doctors });
});

const getDoctorById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const doctor = await userService.getDoctorById(id);
  sendResponse(res, 200, true, 'Doctor retrieved successfully', { doctor });
});

const deleteUser = catchAsync(async (req, res) => {
  const { id } = req.params;
  await userService.deleteUser(id);
  sendResponse(res, 200, true, 'User deleted successfully', null);
});

const getDoctorsByClinicId = catchAsync(async (req, res) => {
  const { clinicId } = req.params;
  const doctors = await userService.getDoctorsByClinicId(clinicId);
  sendResponse(res, 200, true, 'Doctors retrieved successfully', { doctors });
});

const getAllUsers = catchAsync(async (req, res) => {
  const { page, limit, search, roleId, status } = req.query;
  const result = await userService.getAllUsers({ page, limit, search, roleId, status });
  sendResponse(res, 200, true, 'Users retrieved successfully', result);
});

const updateStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const user = await userService.updateStatus(id, status);
  sendResponse(res, 200, true, 'User status updated successfully', { user });
});

const getUserStatistics = catchAsync(async (req, res) => {
  const statistics = await userService.getUserStatistics();
  sendResponse(res, 200, true, 'User statistics retrieved successfully', statistics);
});

module.exports = {
  getMe,
  getUserById,
  createUser,
  updateUser,
  changePassword,
  getAllDoctors,
  getDoctorById,
  deleteUser,
  getDoctorsByClinicId,
  getAllUsers,
  updateStatus,
  getUserStatistics,
};
