const { Doctor_Infor, User } = require('../models');
const AppError = require('../utils/AppError');

const getDoctorInforByDoctorId = async (doctorId) => {
  const doctorInfor = await Doctor_Infor.findOne({
    where: { doctorId },
    include: [
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'firstName', 'lastName', 'email', 'phonenumber', 'image'],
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
  getDoctorInforByDoctorId,
  createDoctorInfor,
  updateDoctorInfor,
  incrementDoctorCount,
};
