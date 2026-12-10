const { Specialty, Markdown } = require('../models');
const AppError = require('../utils/AppError');

const getAllSpecialties = async (options = {}) => {
  const { includeDeleted = false } = options;
  const where = {};
  
  if (includeDeleted) {
    // Chỉ hiển thị items đã xóa
    where.deletedAt = { [require('sequelize').Op.ne]: null };
  } else {
    // Chỉ hiển thị items hoạt động (deletedAt = null)
    where.deletedAt = null;
  }
  
  const specialties = await Specialty.findAll({
    where,
    order: [['id', 'DESC']],
    paranoid: false, // Tắt paranoid mode để tự filter theo where clause
  });
  return specialties;
};

const getSpecialtyById = async (id) => {
  const specialty = await Specialty.findByPk(id, {
    include: [
      {
        model: Markdown,
        as: 'markdowns',
        where: { specialtyId: id },
        required: false,
      },
    ],
  });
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

const restoreSpecialty = async (id) => {
  const specialty = await Specialty.findByPk(id, { paranoid: false });
  if (!specialty) {
    throw new AppError('Specialty not found', 404);
  }
  await specialty.restore();
  return specialty;
};

module.exports = {
  getAllSpecialties,
  getSpecialtyById,
  createSpecialty,
  updateSpecialty,
  deleteSpecialty,
  restoreSpecialty,
};
