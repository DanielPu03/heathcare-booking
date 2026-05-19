const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const bookingService = require('../services/booking.service');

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

module.exports = {
  createBooking,
  getMyBookings,
  getDoctorBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
};
