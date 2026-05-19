const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const allcodeRoutes = require('./allcode.routes');
const clinicRoutes = require('./clinic.routes');
const specialtyRoutes = require('./specialty.routes');
const scheduleRoutes = require('./schedule.routes');
const bookingRoutes = require('./booking.routes');
const paymentRoutes = require('./payment.routes');
const uploadRoutes = require('./upload.routes');
const doctorInforRoutes = require('./doctorInfor.routes');
const markdownRoutes = require('./markdown.routes');
const historyRoutes = require('./history.routes');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/allcodes', allcodeRoutes);
router.use('/clinics', clinicRoutes);
router.use('/specialties', specialtyRoutes);
router.use('/schedules', scheduleRoutes);
router.use('/bookings', bookingRoutes);
router.use('/payments', paymentRoutes);
router.use('/upload', uploadRoutes);
router.use('/doctor-infor', doctorInforRoutes);
router.use('/markdowns', markdownRoutes);
router.use('/histories', historyRoutes);

module.exports = router;
