const bcrypt = require('bcryptjs');
const { User } = require('../models');
const AppError = require('../utils/AppError');

const getUserById = async (id) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};

const updateUser = async (id, updateData, currentUserId) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (id !== currentUserId) {
    throw new AppError('You can only update your own profile', 403);
  }

  await user.update(updateData);
  return user;
};

const changePassword = async (id, currentPassword, newPassword) => {
  const user = await User.scope('withCredentials').findByPk(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!(await bcrypt.compare(currentPassword, user.password))) {
    throw new AppError('Current password is incorrect', 401);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await user.update({ password: hashedPassword });

  return { message: 'Password changed successfully' };
};

const getAllDoctors = async () => {
  const doctors = await User.findAll({
    where: { roleId: 'R2' },
    attributes: { exclude: ['password', 'refreshToken'] },
  });
  return doctors;
};

const getDoctorById = async (id) => {
  const doctor = await User.findOne({
    where: { id, roleId: 'R2' },
    attributes: { exclude: ['password', 'refreshToken'] },
    include: [
      {
        model: require('../models/Doctor_Infor'),
        as: 'doctorInfor',
      },
    ],
  });

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  return doctor;
};

module.exports = {
  getUserById,
  updateUser,
  changePassword,
  getAllDoctors,
  getDoctorById,
};
