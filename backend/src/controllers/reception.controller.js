const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const receptionService = require('../services/reception.service');

const getClinics = catchAsync(async (req, res) => {
  const clinics = await receptionService.getClinics();
  sendResponse(res, 200, true, 'Clinics retrieved successfully', { clinics });
});

const getClinicById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const clinic = await receptionService.getClinicById(id);
  sendResponse(res, 200, true, 'Clinic retrieved successfully', { clinic });
});

const getDoctors = catchAsync(async (req, res) => {
  const { clinicId } = req.query;
  const doctors = await receptionService.getDoctors(clinicId);
  sendResponse(res, 200, true, 'Doctors retrieved successfully', { doctors });
});

const getDashboard = catchAsync(async (req, res) => {
  const { clinicId, date } = req.query;
  const stats = await receptionService.getDashboard(clinicId, date);
  sendResponse(res, 200, true, 'Dashboard retrieved successfully', { stats });
});

const getSchedules = catchAsync(async (req, res) => {
  const { clinicId, date, doctorId, specialtyId } = req.query;
  const schedules = await receptionService.getSchedules(clinicId, { date, doctorId, specialtyId });
  sendResponse(res, 200, true, 'Schedules retrieved successfully', { schedules });
});

const getBookings = catchAsync(async (req, res) => {
  const { clinicId, date, q, status, limit, offset } = req.query;
  const data = await receptionService.getBookings(clinicId, { date, q, status, limit, offset });
  sendResponse(res, 200, true, 'Bookings retrieved successfully', data);
});

const getBookingById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { clinicId } = req.query;
  const booking = await receptionService.getBookingById(clinicId, id);
  sendResponse(res, 200, true, 'Booking retrieved successfully', { booking });
});

const getSpecialties = catchAsync(async (req, res) => {
  const { clinicId } = req.query;
  const specialties = await receptionService.getSpecialties(clinicId);
  sendResponse(res, 200, true, 'Specialties retrieved successfully', { specialties });
});

const getShiftTimes = catchAsync(async (req, res) => {
  const shiftTimes = await receptionService.getShiftTimes();
  sendResponse(res, 200, true, 'Shift times retrieved successfully', { shiftTimes });
});

const confirmCashPayment = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await receptionService.confirmCashPayment(id, req.user.id);
  sendResponse(res, 200, true, 'Đã xác nhận thu tiền mặt', result);
});

const requestRefund = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  const result = await receptionService.requestRefund(id, req.user.id, reason);
  sendResponse(res, 200, true, 'Đã gửi yêu cầu hoàn tiền', result);
});

const confirmCashRefund = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await receptionService.confirmCashRefund(id, req.user.id);
  sendResponse(res, 200, true, 'Đã xác nhận hoàn tiền mặt', result);
});

module.exports = {
  getClinics,
  getClinicById,
  getDoctors,
  getDashboard,
  getSchedules,
  getBookings,
  getBookingById,
  getSpecialties,
  getShiftTimes,
  confirmCashPayment,
  requestRefund,
  confirmCashRefund,
};