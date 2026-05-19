const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const { updateUserSchema, changePasswordSchema } = require('../validations/user.validation');
const validate = require('../middlewares/validation');
const upload = require('../config/multer');

router.get('/me', protect, userController.getMe);
router.get('/doctors', userController.getAllDoctors);
router.get('/doctors/:id', userController.getDoctorById);
router.get('/:id', protect, userController.getUserById);
router.patch('/:id', protect, validate(updateUserSchema), userController.updateUser);
router.patch('/:id/image', protect, upload.single('userImage'), userController.updateUser);
router.patch('/change-password', protect, validate(changePasswordSchema), userController.changePassword);

module.exports = router;
