const { sendEmail } = require('../config/email');
const { getBookingConfirmationEmail, getBookingCancellationEmail } = require('../utils/emailTemplates');

const sendBookingConfirmation = async (bookingData) => {
  const { patientEmail, patientName, doctorName, date, time, token, clinicName } = bookingData;

  const html = getBookingConfirmationEmail({
    patientName,
    doctorName,
    date,
    time,
    token,
    clinicName,
  });

  await sendEmail({
    email: patientEmail,
    subject: 'Booking Confirmation - Healthcare Booking',
    html,
  });
};

const sendBookingCancellation = async (bookingData) => {
  const { patientEmail, patientName, doctorName, date, time } = bookingData;

  const html = getBookingCancellationEmail({
    patientName,
    doctorName,
    date,
    time,
  });

  await sendEmail({
    email: patientEmail,
    subject: 'Booking Cancelled - Healthcare Booking',
    html,
  });
};

module.exports = {
  sendBookingConfirmation,
  sendBookingCancellation,
};
