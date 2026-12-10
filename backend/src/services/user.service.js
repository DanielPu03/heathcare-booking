const bcrypt = require('bcryptjs');
const { User, Doctor_Infor, Doctor_Clinic_Specialty, Specialty, Clinic, Markdown, Allcode } = require('../models');
const AppError = require('../utils/AppError');
const { uploadImageFromBase64 } = require('../utils/cloudinary');

const getUserById = async (id) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};

const createUser = async (userData) => {

  // Extract doctor information fields
  const {
    specialtyId,
    clinicId,
    priceId,
    ...userFields
  } = userData;
  
  // Hash password
  const hashedPassword = await bcrypt.hash(userFields.password, 12);
  delete userFields.password;
  
  // Handle image - store URL directly if provided, or upload base64 to Cloudinary, or use local file path
  let imageUrl = null;
  if (userFields.image) {
    if (userFields.image.startsWith('data:image')) {
      // TODO: Upload base64 to Cloudinary - disabled temporarily, store base64 directly
      imageUrl = userFields.image;
    } else if (userFields.image.startsWith('http')) {
      // Store URL directly
      imageUrl = userFields.image;
    } else {
      // Local file path from multer
      imageUrl = userFields.image;
    }
    delete userFields.image;
  }
  
  
  // Create user
  const user = await User.create({
    ...userFields,
    clinicId,
    password: hashedPassword,
    image: imageUrl,
  });
  
  
  if (userFields.roleId === 'R2' && (specialtyId || clinicId || priceId)) {
    await Doctor_Infor.create({
      doctorId: user.id,
      priceId,
    });

    if (specialtyId && clinicId) {
      await Doctor_Clinic_Specialty.create({
        doctorId: user.id,
        clinicId,
        specialtyId,
      });
    }
  }

  return user;
};

const updateUser = async (id, updateData, currentUserId) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const currentUser = await User.findByPk(currentUserId);
  
  if (currentUser.roleId !== 'R1' && Number(id) !== Number(currentUserId)) {
    throw new AppError('You can only update your own profile', 403);
  }

  const {
    specialtyId,
    clinicId,
    priceId,
    password,
    ...userUpdateData
  } = updateData;

  if (password && password.trim() !== '') {
    userUpdateData.password = await bcrypt.hash(password, 12);
  }

  await user.update({
    ...userUpdateData,
    clinicId: clinicId !== undefined ? clinicId : user.clinicId,
  });

  if (user.roleId === 'R2' && (specialtyId || clinicId || priceId)) {
    let doctorInfor = await Doctor_Infor.findOne({ where: { doctorId: id } });

    if (doctorInfor) {
      await doctorInfor.update({
        priceId: priceId !== undefined ? priceId : doctorInfor.priceId,
      });
    } else {
      await Doctor_Infor.create({
        doctorId: id,
        priceId,
      });
    }

    if (specialtyId && clinicId) {
      let doctorClinicSpecialty = await Doctor_Clinic_Specialty.findOne({
        where: { doctorId: id, clinicId, specialtyId }
      });

      if (!doctorClinicSpecialty) {
        await Doctor_Clinic_Specialty.create({
          doctorId: id,
          clinicId,
          specialtyId,
        });
      }
    }
  }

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

const getAllDoctors = async (options = {}) => {
  const { includeDeletedClinic = false } = options;
  const doctors = await User.findAll({
    where: {
      roleId: 'R2',
      deletedAt: null,
    },
    attributes: { exclude: ['password', 'refreshToken'] },
    include: [
      {
        model: Doctor_Infor,
        as: 'doctorInfor',
      },
      {
        model: Specialty,
        as: 'specialties',
        where: { deletedAt: null },
        required: false,
      },
      {
        model: Clinic,
        as: 'clinics',
        where: includeDeletedClinic ? {} : { deletedAt: null },
        required: !includeDeletedClinic,
      },
      {
        model: Doctor_Clinic_Specialty,
        as: 'doctorRelations',
        attributes: ['clinicId', 'roomNumber'],
        required: false,
      },
    ],
  });
  return doctors;
};

const getDoctorById = async (id) => {
  const doctor = await User.findOne({
    where: { id, roleId: 'R2' },
    attributes: { exclude: ['password', 'refreshToken'] },
    include: [
      {
        model: Doctor_Infor,
        as: 'doctorInfor',
        include: [
          {
            model: Allcode,
            as: 'priceData',
          },
        ],
      },
      {
        model: Specialty,
        as: 'specialties',
        where: { deletedAt: null },
        required: false,
      },
      {
        model: Clinic,
        as: 'clinics',
        where: { deletedAt: null },
        required: true,
      },
      {
        model: Markdown,
        as: 'markdowns',
        where: { doctorId: id },
        required: false,
      },
      {
        model: Doctor_Clinic_Specialty,
        as: 'doctorRelations',
        attributes: ['clinicId', 'roomNumber'],
        required: false,
      },
    ],
  });

  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  return doctor;
};

const deleteUser = async (id) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Soft delete the user
  await user.destroy();
  return { message: 'User deleted successfully' };
};

const getDoctorsByClinicId = async (clinicId) => {
  const doctors = await User.findAll({
    where: {
      roleId: 'R2',
      deletedAt: null,
    },
    attributes: { exclude: ['password', 'refreshToken'] },
    include: [
      {
        model: Doctor_Infor,
        as: 'doctorInfor',
        include: [
          {
            model: Allcode,
            as: 'priceData',
            required: false,
          },
        ],
      },
      {
        model: Specialty,
        as: 'specialties',
        where: { deletedAt: null },
        required: false,
      },
      {
        model: Clinic,
        as: 'clinics',
        where: { id: clinicId, deletedAt: null },
        required: true,
      },
    ],
  });
  return doctors;
};

const getAllUsers = async (options = {}) => {
  const {
    page = 1,
    limit = 10,
    search = '',
    roleId = '',
    status = '',
  } = options;

  const offset = (page - 1) * limit;

  const whereClause = {
    deletedAt: null,
  };

  if (search) {
    const { Op } = require('sequelize');
    whereClause[Op.or] = [
      { firstName: { [Op.like]: `%${search}%` } },
      { lastName: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
      { phoneNumber: { [Op.like]: `%${search}%` } },
    ];
  }

  if (roleId) {
    whereClause.roleId = roleId;
  }

  if (status) {
    whereClause.status = status;
  }

  const { count, rows } = await User.findAndCountAll({
    where: whereClause,
    attributes: { exclude: ['password', 'refreshToken'] },
    include: [
      { model: Clinic, as: 'clinic', attributes: ['id', 'name'] },
    ],
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [['createdAt', 'DESC']],
  });

  return {
    users: rows,
    pagination: {
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(count / limit),
    },
  };
};

const updateStatus = async (id, status) => {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  await user.update({ status });
  return user;
};

const getUserStatistics = async () => {
  const total = await User.count({ where: { deletedAt: null } });
  const doctors = await User.count({ where: { roleId: 'R2', deletedAt: null } });
  const patients = await User.count({ where: { roleId: 'R3', deletedAt: null } });
  const banned = await User.count({ where: { status: 'BANNED', deletedAt: null } });

  return {
    total,
    doctors,
    patients,
    banned,
  };
};

module.exports = {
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
