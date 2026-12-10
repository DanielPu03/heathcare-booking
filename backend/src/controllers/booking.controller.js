const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const bookingService = require('../services/booking.service');
const emailService = require('../services/email.service');
const vnpayService = require('../services/vnpay.service');
const { Doctor_Infor, Allcode, User } = require('../models');

const createBooking = catchAsync(async (req, res) => {
  const bookingData = {
    ...req.body,
    patientId: req.user.id,
  };
  const result = await bookingService.createBooking(bookingData);
  sendResponse(res, 201, true, 'Booking created successfully', result);
});

const getMyBookings = catchAsync(async (req, res) => {
  const bookings = await bookingService.getBookingsByPatient(req.user.id);
  sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
});

const getDoctorBookings = catchAsync(async (req, res) => {
  const bookings = await bookingService.getBookingsByDoctor(req.user.id);
  sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
});

const getBookingsBySchedule = catchAsync(async (req, res) => {
  const { scheduleId } = req.query;
  const bookings = await bookingService.getBookingsBySchedule(scheduleId);
  sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
});

const getBookingById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const booking = await bookingService.getBookingById(id);
  sendResponse(res, 200, true, 'Booking retrieved successfully', { booking });
});

const updateBookingStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { statusId } = req.body;
  const booking = await bookingService.updateBookingStatus(id, statusId);
  sendResponse(res, 200, true, 'Booking status updated successfully', { booking });
});

const cancelBooking = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await bookingService.cancelBooking(id, req.user.id);
  sendResponse(res, 200, true, result.message, null);
});

const getAllBookings = catchAsync(async (req, res) => {
  const { statusId, doctorId, date, bookingCode, timeType } = req.query;
  const bookings = await bookingService.getAllBookings({ statusId, doctorId, date, bookingCode, timeType });
  sendResponse(res, 200, true, 'Bookings retrieved successfully', { bookings });
});

const adminCancelBooking = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await bookingService.adminCancelBooking(id);
  sendResponse(res, 200, true, result.message, null);
});

const adminPaymentFailed = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await bookingService.adminPaymentFailed(id);
  sendResponse(res, 200, true, result.message, null);
});

const doctorCancelBooking = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const result = await bookingService.doctorCancelBooking(id, reason);
  sendResponse(res, 200, true, result.message, null);
});

const createReexamination = catchAsync(async (req, res) => {
  const { historyId, scheduleId, reason, paymentMethod } = req.body;
  const result = await bookingService.createReexamination(req.user.id, { historyId, scheduleId, reason, paymentMethod });
  sendResponse(res, 201, true, 'Đặt lịch tái khám thành công', result);
});

const notifyBookingSuccess = catchAsync(async (req, res) => {
  const { id } = req.params;
  const booking = await bookingService.getBookingById(id);

  try {
    const doctorInfor = await Doctor_Infor.findOne({ where: { doctorId: booking.doctorId } });
    const timeAllcode = await Allcode.findOne({ where: { keyMap: booking.timeType, type: 'TIME' } });

    const emailRecipient = booking.patientEmail || booking.patient?.email;
    const patientName = booking.patientName || `${booking.patient?.firstName} ${booking.patient?.lastName}`;
    const patientPhone = booking.patientPhone || booking.patient?.phoneNumber || 'Chưa cập nhật';

    const payment = booking.payment;
    const paymentMethodLabel = payment?.paymentMethod === 'PM_COD' ? 'Thanh toán tại phòng khám' : payment?.paymentMethod;
    const paymentStatusLabel = payment?.paymentStatus === 'P_PENDING' ? 'Chưa thanh toán' : payment?.paymentStatus;
    const amount = payment?.amount ? `${payment.amount.toLocaleString('vi-VN')} VNĐ` : '';

    if (emailRecipient) {
      await emailService.sendBookingConfirmation({
        patientEmail: emailRecipient,
        patientName,
        patientPhone,
        doctorName: `${booking.doctor.firstName} ${booking.doctor.lastName}`,
        clinicName: doctorInfor?.nameClinic || 'Healthcare Clinic',
        date: booking.date,
        time: timeAllcode?.valueVi || booking.timeType,
        token: booking.token,
        bookingCode: booking.bookingCode,
        isConfirmation: false,
        paymentMethod: paymentMethodLabel,
        paymentStatus: paymentStatusLabel,
        amount,
      });
    }
  } catch (emailError) {
    console.error('Error sending booking success email:', emailError);
  }

  sendResponse(res, 200, true, 'Email notification sent', { booking });
});

const adminRescheduleDoctor = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { newDoctorId, newDate, newTimeType, reason } = req.body;
  const result = await bookingService.adminRescheduleDoctor({
    bookingId: id,
    newDoctorId,
    newDate,
    newTimeType,
    reason,
    changedBy: req.user.id,
  });
  sendResponse(res, 200, true, 'Doctor rescheduled successfully', result);
});

const patientConfirmReschedule = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await bookingService.patientConfirmReschedule(id, req.user.id);
  sendResponse(res, 200, true, 'Reschedule confirmed successfully', result);
});

const patientDeclineReschedule = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await bookingService.patientDeclineReschedule(id, req.user.id);
  sendResponse(res, 200, true, 'Reschedule declined successfully', result);
});

const requestReschedule = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { newDoctorId, newDate, newTimeType, reason, paymentMethod } = req.body;
  const result = await bookingService.requestReschedule({
    bookingId: id,
    patientId: req.user.id,
    newDoctorId,
    newDate,
    newTimeType,
    reason,
    paymentMethod,
  });
  sendResponse(res, 200, true, 'Reschedule request sent successfully', result);
});

const approveRescheduleRequest = catchAsync(async (req, res) => {
  const { rescheduleId } = req.params;
  const result = await bookingService.approveRescheduleRequest({
    rescheduleId,
    adminId: req.user.id,
  });

  let paymentUrl = null;
  if (result.diffPayment && result.diffPayment.paymentMethod === 'PM_VNPAY') {
    const ipAddr =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.socket?.remoteAddress ||
      req.connection?.remoteAddress ||
      '127.0.0.1';
    const orderInfo = `Thanh toan chenh lech doi bac si ${result.diffPayment.id}`;
    paymentUrl = vnpayService.createPaymentUrl(
      result.diffPayment.amount,
      String(result.diffPayment.id),
      orderInfo,
      ipAddr
    );

    setImmediate(async () => {
      try {
        const booking = result.booking;
        const patient = await User.findByPk(booking.patientId);
        await emailService.sendBookingReschedulePaymentRequired({
          patientEmail: booking.patientEmail || patient?.email,
          patientName: booking.patientName || `${patient?.firstName || ''} ${patient?.lastName || ''}`.trim(),
          amount: Number(result.diffPayment.amount).toLocaleString('vi-VN') + ' VNĐ',
          bookingCode: booking.bookingCode,
          paymentUrl,
        });
      } catch (emailError) {
        console.error('Error sending reschedule VNPay email:', emailError);
      }
    });
  }

  sendResponse(res, 200, true, 'Reschedule request approved successfully', { ...result, paymentUrl });
});

const getRescheduleRequests = catchAsync(async (req, res) => {
  const { status, requester } = req.query;
  const result = await bookingService.getRescheduleRequests({ status, requester });
  sendResponse(res, 200, true, 'Reschedule requests retrieved successfully', result);
});

const rejectRescheduleRequest = catchAsync(async (req, res) => {
  const { rescheduleId } = req.params;
  const { reason } = req.body;
  const result = await bookingService.rejectRescheduleRequest({
    rescheduleId,
    adminId: req.user.id,
    rejectReason: reason,
  });
  sendResponse(res, 200, true, 'Reschedule request rejected successfully', result);
});

const getAvailableNextSlots = catchAsync(async (req, res) => {
  const { id } = req.params;
  const slots = await bookingService.getAvailableNextSlots(id);
  sendResponse(res, 200, true, 'Available next slots retrieved successfully', { slots });
});

const proposeNextSlot = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { proposedTimeType } = req.body;
  const result = await bookingService.proposeNextSlot(id, req.user.id, proposedTimeType);
  sendResponse(res, 200, true, 'Đề xuất chuyển khung giờ đã được gửi', result);
});

const patientConfirmNextSlot = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await bookingService.patientConfirmNextSlot(id, req.user.id);
  sendResponse(res, 200, true, 'Đã xác nhận chuyển khung giờ', result);
});

const patientDeclineNextSlot = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const result = await bookingService.patientDeclineNextSlot(id, req.user.id, reason);
  sendResponse(res, 200, true, 'Đã từ chối đề xuất chuyển khung giờ', result);
});

const requestAdminForSlot = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const result = await bookingService.requestAdminForSlot(id, req.user.id, reason);
  sendResponse(res, 200, true, 'Đã gửi yêu cầu hỗ trợ đến admin', result);
});

module.exports = {
  createBooking,
  getMyBookings,
  getDoctorBookings,
  getBookingsBySchedule,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  getAllBookings,
  adminCancelBooking,
  adminPaymentFailed,
  doctorCancelBooking,
  createReexamination,
  notifyBookingSuccess,
  adminRescheduleDoctor,
  patientConfirmReschedule,
  patientDeclineReschedule,
  requestReschedule,
  approveRescheduleRequest,
  rejectRescheduleRequest,
  getRescheduleRequests,
  getAvailableNextSlots,
  proposeNextSlot,
  patientConfirmNextSlot,
  patientDeclineNextSlot,
  requestAdminForSlot,
};
