const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const { updateUserSchema, changePasswordSchema } = require('../validations/user.validation');
const { registerSchema } = require('../validations/auth.validation');
const validate = require('../middlewares/validation');
const upload = require('../config/multer');

router.get('/me', protect, userController.getMe);
router.get('/doctors', userController.getAllDoctors);
router.get('/doctors/clinic/:clinicId', userController.getDoctorsByClinicId);
router.get('/doctors/:id', userController.getDoctorById);
router.get('/statistics', protect, restrictTo('R1'), userController.getUserStatistics);
router.get('/', protect, restrictTo('R1'), userController.getAllUsers);
router.get('/:id', protect, userController.getUserById);
router.post('/', protect, restrictTo('R1'), upload.single('image'), userController.createUser);
router.delete('/:id', protect, restrictTo('R1'), userController.deleteUser);
router.patch('/:id', protect, upload.single('image'), userController.updateUser);
router.patch('/:id/image', protect, restrictTo('R1'), upload.single('userImage'), userController.updateUser);
router.patch('/:id/status', protect, restrictTo('R1'), userController.updateStatus);
router.patch('/change-password', protect, validate(changePasswordSchema), userController.changePassword);

module.exports = router;
