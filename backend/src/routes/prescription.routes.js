const express = require('express');
const router = express.Router();
const prescriptionController = require('../controllers/prescription.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const { createPrescriptionSchema, updatePrescriptionSchema } = require('../validations/prescription.validation');
const validate = require('../middlewares/validation');

router.post('/', protect, restrictTo('R2', 'R1'), validate(createPrescriptionSchema), prescriptionController.createPrescription);
router.get('/:id', protect, prescriptionController.getPrescriptionById);
router.get('/patient/:patientId', protect, prescriptionController.getPrescriptionsByPatient);
router.get('/doctor/:doctorId', protect, prescriptionController.getPrescriptionsByDoctor);
router.patch('/:id', protect, restrictTo('R2', 'R1'), validate(updatePrescriptionSchema), prescriptionController.updatePrescription);
router.delete('/:id', protect, restrictTo('R2', 'R1'), prescriptionController.deletePrescription);

module.exports = router;
