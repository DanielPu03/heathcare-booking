const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const config = require('../config/config');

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
  const { email, password, firstName, lastName, address, phonenumber, gender, roleId, positionId } = userData;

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
    phonenumber,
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
  const user = await User.scope('withCredentials').findOne({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError('Incorrect email or password', 401);
  }

  if (user.deletedAt) {
    throw new AppError('This account has been deleted', 401);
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

module.exports = {
  register,
  login,
  refreshToken,
  logout,
};
