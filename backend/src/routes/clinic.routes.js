const express = require('express');
const router = express.Router();
const clinicController = require('../controllers/clinic.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const { createClinicSchema, updateClinicSchema } = require('../validations/clinic.validation');
const validate = require('../middlewares/validation');
const upload = require('../config/multer');

router.get('/', clinicController.getAllClinics);
router.get('/:id', clinicController.getClinicById);
router.post('/', protect, restrictTo('R1'), validate(createClinicSchema), clinicController.createClinic);
router.patch('/:id', protect, restrictTo('R1'), clinicController.updateClinic);
router.patch('/:id/image', protect, restrictTo('R1'), upload.single('clinicImage'), clinicController.updateClinic);
router.delete('/:id', protect, restrictTo('R1'), clinicController.deleteClinic);
router.post('/:id/restore', protect, restrictTo('R1'), clinicController.restoreClinic);

module.exports = router;
