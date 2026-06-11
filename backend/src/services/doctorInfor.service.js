const { Doctor_Infor, User, Doctor_Clinic_Specialty } = require('../models');
const AppError = require('../utils/AppError');
const bcrypt = require('bcryptjs');

const createDoctor = async (doctorData) => {
  const {
    email,
    password,
    firstName,
    lastName,
    phoneNumber,
    gender,
    address,
    image,
    clinicId,
    specialtyId,
    priceId,
    provinceId,
    paymentId,
    note,
  } = doctorData;

  // Check if email already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new AppError('Email already exists', 400);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user with doctor role
  const user = await User.create({
    email,
    password: hashedPassword,
    firstName,
    lastName,
    phoneNumber,
    gender,
    address,
    image: image || null,
    roleId: 'R2', // Doctor role
  });

  // Create doctor information
  const doctorInfor = await Doctor_Infor.create({
    doctorId: user.id,
    priceId,
    provinceId,
    paymentId,
    addressClinic: '',
    nameClinic: '',
    note,
    count: 0,
  });

  // Create doctor-clinic-specialty relationship if clinicId and specialtyId are provided
  if (clinicId && specialtyId) {
    await Doctor_Clinic_Specialty.create({
      doctorId: user.id,
      clinicId,
      specialtyId,
    });
  }

  return {
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      roleId: user.roleId,
    },
    doctorInfor,
  };
};

const getAllDoctors = async () => {
  const doctors = await Doctor_Infor.findAll({
    include: [
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'image'],
        where: { roleId: 'R2' }, // Only get users with doctor role
      },
    ],
  });

  return doctors;
};

const getDoctorInforByDoctorId = async (doctorId) => {
  const doctorInfor = await Doctor_Infor.findOne({
    where: { doctorId },
    include: [
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'image'],
      },
    ],
  });

  if (!doctorInfor) {
    throw new AppError('Doctor information not found', 404);
  }

  return doctorInfor;
};

const createDoctorInfor = async (doctorInforData) => {
  const { doctorId, priceId, provinceId, paymentId, addressClinic, nameClinic, note, count } = doctorInforData;

  const existingInfor = await Doctor_Infor.findOne({ where: { doctorId } });
  if (existingInfor) {
    throw new AppError('Doctor information already exists for this doctor', 400);
  }

  const doctorInfor = await Doctor_Infor.create({
    doctorId,
    priceId,
    provinceId,
    paymentId,
    addressClinic,
    nameClinic,
    note,
    count: count || 0,
  });

  return doctorInfor;
};

const updateDoctorInfor = async (doctorId, updateData) => {
  const doctorInfor = await Doctor_Infor.findOne({ where: { doctorId } });
  if (!doctorInfor) {
    throw new AppError('Doctor information not found', 404);
  }

  await doctorInfor.update(updateData);
  return doctorInfor;
};

const incrementDoctorCount = async (doctorId) => {
  const doctorInfor = await Doctor_Infor.findOne({ where: { doctorId } });
  if (!doctorInfor) {
    throw new AppError('Doctor information not found', 404);
  }

  await doctorInfor.increment('count');
  return doctorInfor;
};

module.exports = {
  createDoctor,
  getAllDoctors,
  getDoctorInforByDoctorId,
  createDoctorInfor,
  updateDoctorInfor,
  incrementDoctorCount,
};
