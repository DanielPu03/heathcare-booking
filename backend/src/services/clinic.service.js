const { Clinic } = require('../models');
const AppError = require('../utils/AppError');

const getAllClinics = async () => {
  const clinics = await Clinic.findAll({
    order: [['id', 'DESC']],
  });
  return clinics;
};

const getClinicById = async (id) => {
  const clinic = await Clinic.findByPk(id);
  if (!clinic) {
    throw new AppError('Clinic not found', 404);
  }
  return clinic;
};

const createClinic = async (clinicData) => {
  const clinic = await Clinic.create(clinicData);
  return clinic;
};

const updateClinic = async (id, updateData) => {
  const clinic = await Clinic.findByPk(id);
  if (!clinic) {
    throw new AppError('Clinic not found', 404);
  }
  await clinic.update(updateData);
  return clinic;
};

const deleteClinic = async (id) => {
  const clinic = await Clinic.findByPk(id);
  if (!clinic) {
    throw new AppError('Clinic not found', 404);
  }
  await clinic.destroy();
  return { message: 'Clinic deleted successfully' };
};

module.exports = {
  getAllClinics,
  getClinicById,
  createClinic,
  updateClinic,
  deleteClinic,
};
