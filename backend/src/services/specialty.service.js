const { Specialty } = require('../models');
const AppError = require('../utils/AppError');

const getAllSpecialties = async () => {
  const specialties = await Specialty.findAll({
    order: [['id', 'DESC']],
  });
  return specialties;
};

const getSpecialtyById = async (id) => {
  const specialty = await Specialty.findByPk(id);
  if (!specialty) {
    throw new AppError('Specialty not found', 404);
  }
  return specialty;
};

const createSpecialty = async (specialtyData) => {
  const specialty = await Specialty.create(specialtyData);
  return specialty;
};

const updateSpecialty = async (id, updateData) => {
  const specialty = await Specialty.findByPk(id);
  if (!specialty) {
    throw new AppError('Specialty not found', 404);
  }
  await specialty.update(updateData);
  return specialty;
};

const deleteSpecialty = async (id) => {
  const specialty = await Specialty.findByPk(id);
  if (!specialty) {
    throw new AppError('Specialty not found', 404);
  }
  await specialty.destroy();
  return { message: 'Specialty deleted successfully' };
};

module.exports = {
  getAllSpecialties,
  getSpecialtyById,
  createSpecialty,
  updateSpecialty,
  deleteSpecialty,
};
