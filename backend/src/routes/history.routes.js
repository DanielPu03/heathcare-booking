const express = require('express');
const router = express.Router();
const historyController = require('../controllers/history.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.get('/patient/:patientId', protect, historyController.getHistoriesByPatientId);
router.get('/doctor/:doctorId', protect, restrictTo('R2'), historyController.getHistoriesByDoctorId);
router.get('/booking/:bookingId', protect, historyController.getHistoryByBookingId);
router.get('/:id', protect, historyController.getHistoryById);
router.post('/', protect, restrictTo('R1', 'R2'), historyController.createHistory);
router.patch('/:id', protect, restrictTo('R1', 'R2'), historyController.updateHistory);
router.delete('/:id', protect, restrictTo('R1'), historyController.deleteHistory);

module.exports = router;
