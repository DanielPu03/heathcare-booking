const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const reviewService = require('../services/review.service');

const createReview = catchAsync(async (req, res) => {
  const review = await reviewService.createReview(req.body, req.user);
  sendResponse(res, 201, true, 'Review created successfully', { review });
});

const getReviewById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const review = await reviewService.getReviewById(id);
  sendResponse(res, 200, true, 'Review retrieved successfully', { review });
});

const getReviewsByDoctor = catchAsync(async (req, res) => {
  const { doctorId } = req.params;
  const reviews = await reviewService.getReviewsByDoctor(doctorId);
  sendResponse(res, 200, true, 'Reviews retrieved successfully', { reviews });
});

const getReviewsByPatient = catchAsync(async (req, res) => {
  const { patientId } = req.params;
  const reviews = await reviewService.getReviewsByPatient(patientId);
  sendResponse(res, 200, true, 'Reviews retrieved successfully', { reviews });
});

const updateReview = catchAsync(async (req, res) => {
  const { id } = req.params;
  const review = await reviewService.updateReview(id, req.body, req.user);
  sendResponse(res, 200, true, 'Review updated successfully', { review });
});

const deleteReview = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await reviewService.deleteReview(id);
  sendResponse(res, 200, true, result.message, null);
});

const getAllPendingReviews = catchAsync(async (req, res) => {
  const reviews = await reviewService.getAllPendingReviews();
  sendResponse(res, 200, true, 'Pending reviews retrieved successfully', { reviews });
});

const getAllReviews = catchAsync(async (req, res) => {
  const reviews = await reviewService.getAllReviews();
  sendResponse(res, 200, true, 'Reviews retrieved successfully', { reviews });
});

module.exports = {
  createReview,
  getReviewById,
  getReviewsByDoctor,
  getReviewsByPatient,
  updateReview,
  deleteReview,
  getAllPendingReviews,
  getAllReviews,
};
