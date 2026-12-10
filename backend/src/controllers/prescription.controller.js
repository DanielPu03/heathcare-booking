const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const prescriptionService = require('../services/prescription.service');

const createPrescription = catchAsync(async (req, res) => {
  const prescription = await prescriptionService.createPrescription(req.body);
  sendResponse(res, 201, true, 'Prescription created successfully', { prescription });
});

const getPrescriptionById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const prescription = await prescriptionService.getPrescriptionById(id);
  sendResponse(res, 200, true, 'Prescription retrieved successfully', { prescription });
});

const getPrescriptionsByPatient = catchAsync(async (req, res) => {
  const { patientId } = req.params;
  const prescriptions = await prescriptionService.getPrescriptionsByPatient(patientId);
  sendResponse(res, 200, true, 'Prescriptions retrieved successfully', { prescriptions });
});

const getPrescriptionsByDoctor = catchAsync(async (req, res) => {
  const { doctorId } = req.params;
  const prescriptions = await prescriptionService.getPrescriptionsByDoctor(doctorId);
  sendResponse(res, 200, true, 'Prescriptions retrieved successfully', { prescriptions });
});

const updatePrescription = catchAsync(async (req, res) => {
  const { id } = req.params;
  const prescription = await prescriptionService.updatePrescription(id, req.body);
  sendResponse(res, 200, true, 'Prescription updated successfully', { prescription });
});

const deletePrescription = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await prescriptionService.deletePrescription(id);
  sendResponse(res, 200, true, result.message, null);
});

module.exports = {
  createPrescription,
  getPrescriptionById,
  getPrescriptionsByPatient,
  getPrescriptionsByDoctor,
  updatePrescription,
  deletePrescription,
};
