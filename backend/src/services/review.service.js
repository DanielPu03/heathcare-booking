const { Review, Booking, User } = require('../models');
const AppError = require('../utils/AppError');

const createReview = async (reviewData, currentUser) => {
  const { doctorId, bookingId, comment } = reviewData;
  const patientId = currentUser.id;

  // Validate doctor exists
  const doctor = await User.findOne({ where: { id: doctorId, roleId: 'R2' } });
  if (!doctor) {
    throw new AppError('Doctor not found', 404);
  }

  // bookingId is required
  if (!bookingId) {
    throw new AppError('Booking ID is required', 400);
  }

  // Validate booking exists, belongs to current patient, and is completed
  const booking = await Booking.findOne({
    where: { id: bookingId, patientId },
  });
  if (!booking) {
    throw new AppError('Booking not found or does not belong to this patient', 404);
  }
  if (booking.doctorId != doctorId) {
    throw new AppError('This booking is not for this doctor', 400);
  }
  if (booking.statusId !== 'S3') {
    throw new AppError('You can only review a completed appointment', 400);
  }

  // One booking, one review
  const existingReview = await Review.findOne({
    where: { bookingId },
  });
  if (existingReview) {
    throw new AppError('This appointment has already been reviewed', 400);
  }

  const review = await Review.create({
    patientId,
    doctorId,
    bookingId,
    comment,
    status: 'PENDING',
  });

  return review;
};

const getReviewById = async (id) => {
  const review = await Review.findByPk(id, {
    include: [
      {
        model: User,
        as: 'reviewPatient',
        attributes: { exclude: ['password', 'refreshToken'] },
      },
      {
        model: User,
        as: 'reviewDoctor',
        attributes: { exclude: ['password', 'refreshToken'] },
      },
      {
        model: Booking,
        as: 'reviewBooking',
      },
    ],
  });

  if (!review) {
    throw new AppError('Review not found', 404);
  }

  return review;
};

const getReviewsByDoctor = async (doctorId) => {
  const reviews = await Review.findAll({
    where: { doctorId, status: 'APPROVED' },
    include: [
      {
        model: User,
        as: 'reviewPatient',
        attributes: ['id', 'firstName', 'lastName', 'image'],
      },
      {
        model: Booking,
        as: 'reviewBooking',
        attributes: ['id', 'date'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  return reviews;
};

const getReviewsByPatient = async (patientId) => {
  const reviews = await Review.findAll({
    where: { patientId },
    include: [
      {
        model: User,
        as: 'reviewDoctor',
        attributes: ['id', 'firstName', 'lastName', 'image'],
      },
      {
        model: Booking,
        as: 'reviewBooking',
        attributes: ['id', 'date'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  return reviews;
};

const updateReview = async (id, updateData, currentUser) => {
  const review = await Review.findByPk(id);
  if (!review) {
    throw new AppError('Review not found', 404);
  }

  const isAdmin = currentUser.roleId === 'R1';
  const isOwner = review.patientId === currentUser.id;

  if (!isAdmin && !isOwner) {
    throw new AppError('You do not have permission to update this review', 403);
  }

  const data = {};
  if (isAdmin && updateData.status !== undefined) {
    data.status = updateData.status;
  }
  if (isOwner) {
    if (updateData.comment !== undefined) data.comment = updateData.comment;
  }

  await review.update(data);
  return review;
};

const deleteReview = async (id) => {
  const review = await Review.findByPk(id);
  if (!review) {
    throw new AppError('Review not found', 404);
  }

  await review.destroy();
  return { message: 'Review deleted successfully' };
};

const getAllReviews = async () => {
  const reviews = await Review.findAll({
    include: [
      {
        model: User,
        as: 'reviewPatient',
        attributes: ['id', 'firstName', 'lastName'],
      },
      {
        model: User,
        as: 'reviewDoctor',
        attributes: ['id', 'firstName', 'lastName'],
      },
      {
        model: Booking,
        as: 'reviewBooking',
        attributes: ['id', 'date'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  return reviews;
};

const getAllPendingReviews = async () => {
  const reviews = await Review.findAll({
    where: { status: 'PENDING' },
    include: [
      {
        model: User,
        as: 'reviewPatient',
        attributes: ['id', 'firstName', 'lastName'],
      },
      {
        model: User,
        as: 'reviewDoctor',
        attributes: ['id', 'firstName', 'lastName'],
      },
      {
        model: Booking,
        as: 'reviewBooking',
        attributes: ['id', 'date'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  return reviews;
};

module.exports = {
  createReview,
  getReviewById,
  getReviewsByDoctor,
  getReviewsByPatient,
  updateReview,
  deleteReview,
  getAllReviews,
  getAllPendingReviews,
};
