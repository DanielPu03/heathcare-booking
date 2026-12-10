const { Doctor_Clinic_Specialty, User, Clinic, Specialty } = require('../models');

const getAllDoctorClinicSpecialties = async () => {
  try {
    const relations = await Doctor_Clinic_Specialty.findAll({
      include: [
        {
          model: User,
          as: 'doctor',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          model: Clinic,
          as: 'clinic',
          attributes: ['id', 'name', 'address'],
        },
        {
          model: Specialty,
          as: 'specialty',
          attributes: ['id', 'name', 'description'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
    return relations;
  } catch (error) {
    throw error;
  }
};

const getDoctorClinicSpecialtyById = async (id) => {
  try {
    const relation = await Doctor_Clinic_Specialty.findByPk(id, {
      include: [
        {
          model: User,
          as: 'doctor',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          model: Clinic,
          as: 'clinic',
          attributes: ['id', 'name', 'address'],
        },
        {
          model: Specialty,
          as: 'specialty',
          attributes: ['id', 'name', 'description'],
        },
      ],
    });
    return relation;
  } catch (error) {
    throw error;
  }
};

const getRelationsByDoctor = async (doctorId) => {
  try {
    const relations = await Doctor_Clinic_Specialty.findAll({
      where: { doctorId },
      include: [
        {
          model: Clinic,
          as: 'clinic',
          attributes: ['id', 'name', 'address'],
        },
        {
          model: Specialty,
          as: 'specialty',
          attributes: ['id', 'name', 'description'],
        },
      ],
    });
    return relations;
  } catch (error) {
    throw error;
  }
};

const getRelationsByClinic = async (clinicId) => {
  try {
    const relations = await Doctor_Clinic_Specialty.findAll({
      where: { clinicId },
      include: [
        {
          model: User,
          as: 'doctor',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          model: Specialty,
          as: 'specialty',
          attributes: ['id', 'name', 'description'],
        },
      ],
    });
    return relations;
  } catch (error) {
    throw error;
  }
};

const createDoctorClinicSpecialty = async (relationData) => {
  const { doctorId, clinicId, specialtyId, roomNumber } = relationData;

  try {
    // Check if relation already exists
    const existing = await Doctor_Clinic_Specialty.findOne({
      where: { doctorId, clinicId, specialtyId },
    });

    if (existing) {
      throw new Error('Mối quan hệ bác sĩ-phòng khám-chuyên khoa đã tồn tại');
    }

    // Verify doctor exists
    const doctor = await User.findByPk(doctorId);
    if (!doctor) {
      throw new Error('Bác sĩ không tồn tại');
    }

    // Verify clinic exists
    const clinic = await Clinic.findByPk(clinicId);
    if (!clinic) {
      throw new Error('Phòng khám không tồn tại');
    }

    // Verify specialty exists
    const specialty = await Specialty.findByPk(specialtyId);
    if (!specialty) {
      throw new Error('Chuyên khoa không tồn tại');
    }

    const relation = await Doctor_Clinic_Specialty.create({
      doctorId,
      clinicId,
      specialtyId,
      roomNumber,
    });

    return await getDoctorClinicSpecialtyById(relation.id);
  } catch (error) {
    throw error;
  }
};

const updateDoctorClinicSpecialty = async (id, relationData) => {
  try {
    const relation = await Doctor_Clinic_Specialty.findByPk(id);
    if (!relation) {
      throw new Error('Mối quan hệ không tồn tại');
    }

    const { doctorId, clinicId, specialtyId, roomNumber } = relationData;

    // Check if new combination already exists (excluding current record)
    if (doctorId || clinicId || specialtyId) {
      const existing = await Doctor_Clinic_Specialty.findOne({
        where: {
          id: { [require('sequelize').Op.ne]: id },
          doctorId: doctorId || relation.doctorId,
          clinicId: clinicId || relation.clinicId,
          specialtyId: specialtyId || relation.specialtyId,
        },
      });

      if (existing) {
        throw new Error('Mối quan hệ bác sĩ-phòng khám-chuyên khoa đã tồn tại');
      }
    }

    await relation.update({
      doctorId: doctorId || relation.doctorId,
      clinicId: clinicId || relation.clinicId,
      specialtyId: specialtyId || relation.specialtyId,
      roomNumber: roomNumber !== undefined ? roomNumber : relation.roomNumber,
    });

    return await getDoctorClinicSpecialtyById(id);
  } catch (error) {
    throw error;
  }
};

const deleteDoctorClinicSpecialty = async (id) => {
  try {
    const relation = await Doctor_Clinic_Specialty.findByPk(id);
    if (!relation) {
      throw new Error('Mối quan hệ không tồn tại');
    }

    await relation.destroy();
    return { message: 'Xóa thành công' };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getAllDoctorClinicSpecialties,
  getDoctorClinicSpecialtyById,
  getRelationsByDoctor,
  getRelationsByClinic,
  createDoctorClinicSpecialty,
  updateDoctorClinicSpecialty,
  deleteDoctorClinicSpecialty,
};
