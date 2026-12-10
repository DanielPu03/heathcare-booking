const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/schedule.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const { createScheduleSchema, bulkCreateScheduleSchema, createSchedulesByShiftSchema, updateScheduleSchema } = require('../validations/schedule.validation');
const validate = require('../middlewares/validation');

router.get('/', (req, res, next) => {
  if (req.query.available === 'true') {
    return next();
  }
  return protect(req, res, next);
}, scheduleController.getSchedulesByDoctorAndDate);
router.post('/', protect, restrictTo('R1', 'R2'), validate(createScheduleSchema), scheduleController.createSchedule);
router.post('/bulk', protect, restrictTo('R1', 'R2'), validate(bulkCreateScheduleSchema), scheduleController.bulkCreateSchedules);
router.post('/by-shift', protect, restrictTo('R1', 'R2'), validate(createSchedulesByShiftSchema), scheduleController.createSchedulesByShift);
router.patch('/:id', protect, restrictTo('R1', 'R2'), validate(updateScheduleSchema), scheduleController.updateSchedule);
router.delete('/:id', protect, restrictTo('R1', 'R2'), scheduleController.deleteSchedule);

module.exports = router;
