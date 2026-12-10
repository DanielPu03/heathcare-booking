const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const { createReviewSchema, updateReviewSchema } = require('../validations/review.validation');
const validate = require('../middlewares/validation');

router.post('/', protect, validate(createReviewSchema), reviewController.createReview);
router.get('/:id', protect, reviewController.getReviewById);

// Public: reviews for a doctor
router.get('/doctor/:doctorId', reviewController.getReviewsByDoctor);

router.get('/patient/:patientId', protect, reviewController.getReviewsByPatient);

// Owner or admin can update review
router.patch('/:id', protect, validate(updateReviewSchema), reviewController.updateReview);

// Admin can manage reviews
router.get('/admin/all', protect, restrictTo('R1'), reviewController.getAllReviews);
router.delete('/:id', protect, restrictTo('R1'), reviewController.deleteReview);
router.get('/pending/all', protect, restrictTo('R1'), reviewController.getAllPendingReviews);

module.exports = router;
