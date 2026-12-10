const express = require('express');
const router = express.Router();
const doctorClinicSpecialtyController = require('../controllers/doctorClinicSpecialty.controller');
const { protect } = require('../middlewares/auth');

router.get('/', protect, doctorClinicSpecialtyController.getAllDoctorClinicSpecialties);
router.get('/doctor/:doctorId', protect, doctorClinicSpecialtyController.getRelationsByDoctor);
router.get('/clinic/:clinicId', protect, doctorClinicSpecialtyController.getRelationsByClinic);
router.get('/:id', protect, doctorClinicSpecialtyController.getDoctorClinicSpecialtyById);
router.post('/', protect, doctorClinicSpecialtyController.createDoctorClinicSpecialty);
router.put('/:id', protect, doctorClinicSpecialtyController.updateDoctorClinicSpecialty);
router.delete('/:id', protect, doctorClinicSpecialtyController.deleteDoctorClinicSpecialty);

module.exports = router;
