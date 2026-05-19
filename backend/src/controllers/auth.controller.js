const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const authService = require('../services/auth.service');
const config = require('../config/config');

const register = catchAsync(async (req, res) => {
  const result = await authService.register(req.body);

  res.cookie('refreshToken', result.refreshToken || '', {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  sendResponse(res, 201, true, 'Registration successful', {
    user: result.user,
    accessToken: result.accessToken,
  });
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);

  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  sendResponse(res, 200, true, 'Login successful', {
    user: result.user,
    accessToken: result.accessToken,
  });
});

const refreshToken = catchAsync(async (req, res) => {
  const { refreshToken } = req.cookies;
  if (!refreshToken) {
    return sendResponse(res, 401, false, 'Refresh token not found', null);
  }

  const result = await authService.refreshToken(refreshToken);

  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  sendResponse(res, 200, true, 'Token refreshed successfully', {
    accessToken: result.accessToken,
  });
});

const logout = catchAsync(async (req, res) => {
  await authService.logout(req.user.id);

  res.clearCookie('refreshToken');

  sendResponse(res, 200, true, 'Logout successful', null);
});

const getMe = catchAsync(async (req, res) => {
  sendResponse(res, 200, true, 'User retrieved successfully', {
    user: req.user,
  });
});

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  getMe,
};
