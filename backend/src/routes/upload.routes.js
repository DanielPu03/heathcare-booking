const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');
const upload = require('../config/multer');
const { protect } = require('../middlewares/auth');

router.post('/single', protect, upload.single('file'), uploadController.uploadSingle);
router.post('/cloudinary', protect, upload.single('file'), uploadController.uploadSingleCloudinary);
router.post('/user-image', protect, upload.single('userImage'), uploadController.uploadSingle);
router.post('/clinic-image', protect, upload.single('clinicImage'), uploadController.uploadSingle);
router.post('/specialty-image', protect, upload.single('specialtyImage'), uploadController.uploadSingle);
router.post('/history-files', protect, upload.uploadHistoryFiles.array('historyFiles', 5), uploadController.uploadMultiple);

module.exports = router;
