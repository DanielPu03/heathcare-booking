const express = require('express');
const router = express.Router();
const specialtyController = require('../controllers/specialty.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const { createSpecialtySchema, updateSpecialtySchema } = require('../validations/specialty.validation');
const validate = require('../middlewares/validation');
const upload = require('../config/multer');

router.get('/', specialtyController.getAllSpecialties);
router.get('/:id', specialtyController.getSpecialtyById);
router.post('/', protect, restrictTo('R1'), validate(createSpecialtySchema), specialtyController.createSpecialty);
router.patch('/:id', protect, restrictTo('R1'), validate(updateSpecialtySchema), specialtyController.updateSpecialty);
router.patch('/:id/image', protect, restrictTo('R1'), upload.single('specialtyImage'), specialtyController.updateSpecialty);
router.delete('/:id', protect, restrictTo('R1'), specialtyController.deleteSpecialty);
router.post('/:id/restore', protect, restrictTo('R1'), specialtyController.restoreSpecialty);

module.exports = router;
