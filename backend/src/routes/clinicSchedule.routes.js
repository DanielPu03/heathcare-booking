const express = require('express');
const router = express.Router();
const clinicScheduleController = require('../controllers/clinicSchedule.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.get('/clinic/:clinicId', clinicScheduleController.getClinicSchedules);
router.patch('/clinic/:clinicId', protect, restrictTo('R1'), clinicScheduleController.upsertClinicSchedules);
router.delete('/clinic/:clinicId', protect, restrictTo('R1'), clinicScheduleController.deleteClinicSchedules);

module.exports = router;
