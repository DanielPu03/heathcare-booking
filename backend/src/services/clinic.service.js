const { Clinic, Markdown } = require('../models');
const AppError = require('../utils/AppError');

const getAllClinics = async (options = {}) => {
  const { includeDeleted = false } = options;
  const where = {};
  
  if (includeDeleted) {
    // Chỉ hiển thị items đã xóa
    where.deletedAt = { [require('sequelize').Op.ne]: null };
  } else {
    // Chỉ hiển thị items hoạt động (deletedAt = null)
    where.deletedAt = null;
  }
  
  const clinics = await Clinic.findAll({
    where,
    order: [['id', 'DESC']],
    paranoid: false, // Tắt paranoid mode để tự filter theo where clause
  });
  return clinics;
};

const getClinicById = async (id) => {
  try {
    const clinic = await Clinic.findByPk(id, {
      include: [
        {
          model: Markdown,
          as: 'markdowns',
          required: false,
        },
      ],
    });
    if (!clinic) {
      throw new AppError('Clinic not found', 404);
    }
    return clinic;
  } catch (error) {
    throw error;
  }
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

const restoreClinic = async (id) => {
  const clinic = await Clinic.findByPk(id, { paranoid: false });
  if (!clinic) {
    throw new AppError('Clinic not found', 404);
  }
  await clinic.restore();
  return clinic;
};

module.exports = {
  getAllClinics,
  getClinicById,
  createClinic,
  updateClinic,
  deleteClinic,
  restoreClinic,
};
