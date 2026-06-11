const express = require('express');
const router = express.Router();
const doctorInforController = require('../controllers/doctorInfor.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.post('/create', protect, restrictTo('R1'), doctorInforController.createDoctor);
router.get('/', doctorInforController.getAllDoctors);
router.get('/doctor/:doctorId', doctorInforController.getDoctorInforByDoctorId);
router.post('/', protect, restrictTo('R1'), doctorInforController.createDoctorInfor);
router.patch('/doctor/:doctorId', protect, restrictTo('R1', 'R2'), doctorInforController.updateDoctorInfor);
router.patch('/doctor/:doctorId/increment', protect, restrictTo('R1'), doctorInforController.incrementDoctorCount);

module.exports = router;
