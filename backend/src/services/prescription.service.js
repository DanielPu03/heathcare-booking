const { Prescription, History, User, Booking, Clinic, Specialty, Doctor_Clinic_Specialty } = require('../models');
const AppError = require('../utils/AppError');
const emailService = require('./email.service');
const config = require('../config/config');
const generatePrescriptionPDF = require('../utils/generatePrescriptionPDF');

const createPrescription = async (prescriptionData) => {
  const { historyId, doctorId, patientId, medications, diagnosis, notes } = prescriptionData;

  // Validate history exists
  const history = await History.findByPk(historyId);
  if (!history) {
    throw new AppError('History not found', 404);
  }

  // Validate doctor exists
  const doctor = await User.findOne({ where: { id: doctorId, roleId: 'R2' } });
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  // Validate patient exists
  const patient = await User.findByPk(patientId);
  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  const prescription = await Prescription.create({
    historyId,
    doctorId,
    patientId,
    medications,
    diagnosis,
    notes,
    status: 'ACTIVE',
  });

  const prescriptionUrl = `${config.clientUrl}/patient/prescriptions/${prescription.id}`;
  const meds = typeof medications === 'string' ? JSON.parse(medications) : medications;
  const patientName = `${patient.firstName || ''} ${patient.lastName || ''}`.trim() || 'Bệnh nhân';
  const doctorName = `${doctor.firstName || ''} ${doctor.lastName || ''}`.trim() || 'Bác sĩ';
  const date = new Date(history.createdAt || new Date()).toLocaleDateString('vi-VN');

  const booking = await Booking.findByPk(history.bookingId, {
    include: [
      { model: Clinic, as: 'clinic', attributes: ['name'] },
    ],
  });
  const clinicName = booking?.clinic?.name || 'Chưa cập nhật';
  const specialty = await Doctor_Clinic_Specialty.findOne({
    where: { doctorId, clinicId: booking?.clinicId },
    include: [{ model: Specialty, as: 'specialty', attributes: ['name'] }],
  });
  const specialtyName = specialty?.specialty?.name || 'Chưa cập nhật';

  try {
    const pdfBuffer = await generatePrescriptionPDF({
      patientName,
      doctorName,
      clinicName,
      specialtyName,
      date,
      medications: meds || [],
      notes,
      prescriptionUrl,
      signature: history.signature,
      reexaminationDate: history.reexaminationDate,
    });

    await emailService.sendPrescriptionEmail({
      patientEmail: patient.email,
      patientName,
      doctorName,
      clinicName,
      specialtyName,
      date,
      medications: meds || [],
      notes,
      prescriptionUrl,
      pdfBuffer,
    });
  } catch (error) {
    console.error('Error sending prescription email:', error);
  }

  return prescription;
};

const getPrescriptionById = async (id) => {
  const prescription = await Prescription.findByPk(id, {
    include: [
      {
        model: History,
        as: 'history',
      },
      {
        model: User,
        as: 'prescriptionDoctor',
        attributes: { exclude: ['password', 'refreshToken'] },
      },
      {
        model: User,
        as: 'prescriptionPatient',
        attributes: { exclude: ['password', 'refreshToken'] },
      },
    ],
  });

  if (!prescription) {
    throw new AppError('Prescription not found', 404);
  }

  return prescription;
};

const getPrescriptionsByPatient = async (patientId) => {
  const prescriptions = await Prescription.findAll({
    where: { patientId },
    include: [
      {
        model: History,
        as: 'history',
      },
      {
        model: User,
        as: 'prescriptionDoctor',
        attributes: { exclude: ['password', 'refreshToken'] },
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  return prescriptions;
};

const getPrescriptionsByDoctor = async (doctorId) => {
  const prescriptions = await Prescription.findAll({
    where: { doctorId },
    include: [
      {
        model: History,
        as: 'history',
      },
      {
        model: User,
        as: 'prescriptionPatient',
        attributes: { exclude: ['password', 'refreshToken'] },
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  return prescriptions;
};

const updatePrescription = async (id, updateData) => {
  const prescription = await Prescription.findByPk(id);
  if (!prescription) {
    throw new AppError('Prescription not found', 404);
  }

  await prescription.update(updateData);
  return prescription;
};

const deletePrescription = async (id) => {
  const prescription = await Prescription.findByPk(id);
  if (!prescription) {
    throw new AppError('Prescription not found', 404);
  }

  await prescription.destroy();
  return { message: 'Prescription deleted successfully' };
};

module.exports = {
  createPrescription,
  getPrescriptionById,
  getPrescriptionsByPatient,
  getPrescriptionsByDoctor,
  updatePrescription,
  deletePrescription,
};
