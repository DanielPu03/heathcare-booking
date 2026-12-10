const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const config = require('../config/config');
const emailService = require('./email.service');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, config.jwt.accessSecret, {
    expiresIn: config.jwt.accessExpiresIn,
  });

  const refreshToken = jwt.sign({ id: userId }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });

  return { accessToken, refreshToken };
};

const register = async (userData) => {
  const { email, password, firstName, lastName, address, phoneNumber, gender, roleId, positionId } = userData;

  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError('Email already exists', 400);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    email,
    password: hashedPassword,
    firstName,
    lastName,
    address,
    phoneNumber,
    gender,
    roleId,
    positionId,
  });

  const { accessToken, refreshToken } = generateTokens(user.id);

  await user.update({ refreshToken });

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roleId: user.roleId,
      positionId: user.positionId,
    },
    accessToken,
  };
};

const login = async (email, password) => {
  const user = await User.scope('withCredentials').findOne({
    where: { email },
    include: [{ model: require('../models').Clinic, as: 'clinic', attributes: ['id', 'name'] }],
  });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError('Tài khoản hoặc mật khẩu không đúng!', 401);
  }

  if (user.deletedAt) {
    throw new AppError('Tài khoản bị khóa!', 401);
  }

  const { accessToken, refreshToken } = generateTokens(user.id);

  await user.update({ refreshToken });

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roleId: user.roleId,
      positionId: user.positionId,
      clinicId: user.clinicId,
      clinic: user.clinic,
    },
    accessToken,
    refreshToken,
  };
};

const refreshToken = async (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);

    const user = await User.scope('withCredentials').findByPk(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      throw new AppError('Invalid refresh token', 401);
    }

    if (user.deletedAt) {
      throw new AppError('This account has been deleted', 401);
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user.id);

    await user.update({ refreshToken: newRefreshToken });

    return { accessToken, refreshToken: newRefreshToken };
  } catch (error) {
    throw new AppError('Invalid or expired refresh token', 401);
  }
};

const logout = async (userId) => {
  await User.update({ refreshToken: null }, { where: { id: userId } });
};

const forgotPassword = async (email) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new AppError('Email không tồn tại!', 404);
  }

  const resetToken = jwt.sign(
    { id: user.id, type: 'password-reset' },
    config.jwt.resetSecret,
    { expiresIn: config.jwt.resetExpiresIn }
  );

  const resetUrl = `${config.clientUrl}/reset-password?token=${resetToken}`;

  await emailService.sendPasswordResetEmail({
    email: user.email,
    firstName: user.firstName,
    resetUrl,
  });

  return { message: 'Đã gửi email đặt lại mật khẩu!' };
};

const resetPassword = async (token, password) => {
  let decoded;
  try {
    decoded = jwt.verify(token, config.jwt.resetSecret);
  } catch (error) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  if (decoded.type !== 'password-reset') {
    throw new AppError('Invalid reset token', 400);
  }

  const user = await User.scope('withCredentials').findByPk(decoded.id);
  if (!user) {
    throw new AppError('Không tìm thấy user!', 404);
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  await user.update({ password: hashedPassword, refreshToken: null });

  return { message: 'Đặt lại mật khẩu thành công!' };
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
};
