const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/schedule.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const { createScheduleSchema, bulkCreateScheduleSchema } = require('../validations/schedule.validation');
const validate = require('../middlewares/validation');

router.get('/', protect, scheduleController.getSchedulesByDoctorAndDate);
router.post('/', protect, restrictTo('R1', 'R2'), validate(createScheduleSchema), scheduleController.createSchedule);
router.post('/bulk', protect, restrictTo('R1', 'R2'), validate(bulkCreateScheduleSchema), scheduleController.bulkCreateSchedules);
router.delete('/:id', protect, restrictTo('R1', 'R2'), scheduleController.deleteSchedule);

module.exports = router;
