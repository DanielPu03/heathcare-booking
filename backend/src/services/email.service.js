const { sendEmail } = require('../config/email');
const {
  getBookingConfirmationEmail,
  getBookingCancellationEmail,
  getDoctorNewBookingEmail,
  getDoctorBookingCancelledEmail,
  getDoctorReminderEmail,
  getAdminPaymentEmail,
  getAdminRefundEmail,
  getPatientRefundEmail,
  getAdminErrorEmail,
  getPatientPaymentSuccessEmail,
  getPatientPaymentFailedEmail,
  getPasswordResetEmail,
  getPrescriptionEmail,
  getBookingRescheduledToPatientEmail,
} = require('../utils/emailTemplates');

const sendBookingConfirmation = async (bookingData) => {
  const { patientEmail, patientName, patientPhone, doctorName, date, time, token, clinicName, isConfirmation, paymentMethod, paymentStatus, amount, bookingCode } = bookingData;

  const html = getBookingConfirmationEmail({
    patientName,
    patientPhone,
    doctorName,
    date,
    time,
    token,
    clinicName,
    isConfirmation,
    paymentMethod,
    paymentStatus,
    amount,
    bookingCode,
  });

  const subject = isConfirmation
    ? 'Lịch khám đã được xác nhận - Healthcare Booking'
    : 'Xác nhận đặt lịch khám - Healthcare Booking';

  await sendEmail({
    email: patientEmail,
    subject,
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
    subject: 'Lịch khám đã bị hủy - Healthcare Booking',
    html,
  });
};

const sendDoctorNewBookingEmail = async (bookingData) => {
  const { doctorEmail, doctorName, patientName, patientPhone, date, time, clinicName, bookingCode } = bookingData;

  const html = getDoctorNewBookingEmail({
    doctorName,
    patientName,
    patientPhone,
    date,
    time,
    clinicName,
    bookingCode,
  });

  await sendEmail({
    email: doctorEmail,
    subject: 'Lịch khám mới - Healthcare Booking',
    html,
  });
};

const sendDoctorBookingCancelledEmail = async (bookingData) => {
  const { doctorEmail, doctorName, patientName, date, time } = bookingData;

  const html = getDoctorBookingCancelledEmail({
    doctorName,
    patientName,
    date,
    time,
  });

  await sendEmail({
    email: doctorEmail,
    subject: 'Lịch khám đã bị hủy - Healthcare Booking',
    html,
  });
};

const sendDoctorReminderEmail = async (bookingData) => {
  const { doctorEmail, doctorName, patientName, patientPhone, date, time, clinicName } = bookingData;

  const html = getDoctorReminderEmail({
    doctorName,
    patientName,
    patientPhone,
    date,
    time,
    clinicName,
  });

  await sendEmail({
    email: doctorEmail,
    subject: 'Nhắc nhở lịch khám - Healthcare Booking',
    html,
  });
};

const sendAdminPaymentEmail = async (paymentData) => {
  const { adminEmail, adminName, patientName, amount, bookingCode, paymentMethod } = paymentData;

  const html = getAdminPaymentEmail({
    adminName,
    patientName,
    amount,
    bookingCode,
    paymentMethod,
  });

  await sendEmail({
    email: adminEmail,
    subject: 'Thanh toán thành công - Healthcare Booking',
    html,
  });
};

const sendAdminRefundEmail = async (refundData) => {
  const { adminEmail, adminName, patientName, amount, bookingCode, reason } = refundData;

  const html = getAdminRefundEmail({
    adminName,
    patientName,
    amount,
    bookingCode,
    reason,
  });

  await sendEmail({
    email: adminEmail,
    subject: 'Yêu cầu hoàn tiền - Healthcare Booking',
    html,
  });
};

const sendPatientRefundEmail = async (refundData) => {
  const { patientEmail, patientName, amount, bookingCode, doctorName, appointmentDate, appointmentTime } = refundData;

  const html = getPatientRefundEmail({
    patientName,
    amount,
    bookingCode,
    doctorName,
    appointmentDate,
    appointmentTime,
  });

  await sendEmail({
    email: patientEmail,
    subject: 'Hoàn tiền thành công - Healthcare Booking',
    html,
  });
};

const sendAdminErrorEmail = async (errorData) => {
  const { adminEmail, adminName, errorType, errorMessage, timestamp } = errorData;

  const html = getAdminErrorEmail({
    adminName,
    errorType,
    errorMessage,
    timestamp,
  });

  await sendEmail({
    email: adminEmail,
    subject: 'Lỗi hệ thống - Healthcare Booking',
    html,
  });
};

const sendPatientPaymentSuccessEmail = async (paymentData) => {
  const { patientEmail, patientName, doctorName, date, time, amount, bookingCode, clinicName } = paymentData;

  const html = getPatientPaymentSuccessEmail({
    patientName,
    doctorName,
    date,
    time,
    amount,
    bookingCode,
    clinicName,
  });

  await sendEmail({
    email: patientEmail,
    subject: 'Thanh toán thành công - Healthcare Booking',
    html,
  });
};

const sendPatientPaymentFailedEmail = async (paymentData) => {
  const { patientEmail, patientName, doctorName, date, time, bookingCode, reason } = paymentData;

  const html = getPatientPaymentFailedEmail({
    patientName,
    doctorName,
    date,
    time,
    bookingCode,
    reason,
  });

  await sendEmail({
    email: patientEmail,
    subject: 'Thanh toán thất bại - Healthcare Booking',
    html,
  });
};

const sendPasswordResetEmail = async (resetData) => {
  const { email, firstName, resetUrl } = resetData;

  const html = getPasswordResetEmail({
    firstName,
    resetUrl,
  });

  await sendEmail({
    email,
    subject: 'Đặt lại mật khẩu - Healthcare Booking',
    html,
  });
};

const sendPrescriptionEmail = async (prescriptionData) => {
  const { patientEmail, patientName, doctorName, clinicName, specialtyName, date, reexaminationDate, pdfBuffer } = prescriptionData;

  const html = getPrescriptionEmail({
    patientName,
    doctorName,
    clinicName,
    specialtyName,
    date,
    reexaminationDate,
  });

  const attachments = [];
  if (pdfBuffer) {
    attachments.push({
      filename: 'don-thuoc.pdf',
      content: pdfBuffer,
      contentType: 'application/pdf',
    });
  }

  await sendEmail({
    email: patientEmail,
    subject: 'Đơn thuốc - Healthcare Booking',
    html,
    attachments,
  });
};

const sendBookingRescheduledToPatient = async (bookingData) => {
  const { patientEmail, patientName, oldDoctorName, doctorName, clinicName, date, time, bookingCode, reason } = bookingData;

  const html = getBookingRescheduledToPatientEmail({
    patientName,
    oldDoctorName,
    doctorName,
    clinicName,
    date,
    time,
    bookingCode,
    reason,
  });

  await sendEmail({
    to: patientEmail,
    subject: 'Lịch khám của bạn đã được đổi bác sĩ - Healthcare Booking',
    html,
  });
};

const sendBookingReschedulePaymentRequired = async (paymentData) => {
  const { patientEmail, patientName, amount, bookingCode, paymentUrl } = paymentData;

  const paymentLinkHtml = paymentUrl
    ? `<p><a href="${paymentUrl}" style="padding:10px 15px;background:#28a745;color:#fff;text-decoration:none;border-radius:4px;">Thanh toán VNPay ngay</a></p>
       <p>Hoặc sao chép liên kết: <code>${paymentUrl}</code></p>`
    : '<p>Vui lòng đăng nhập hệ thống vào mục <strong>Lịch sử thanh toán</strong> để hoàn tất thanh toán.</p>';

  const html = `
    <!DOCTYPE html>
    <html>
    <body>
      <h2>Yêu cầu thanh toán chênh lệch đổi bác sĩ</h2>
      <p>Xin chào ${patientName || 'Quý khách'},</p>
      <p>Lịch khám <strong>${bookingCode || ''}</strong> đã được admin duyệt đổi bác sĩ. Bạn cần thanh toán thêm số tiền chênh lệch là <strong>${amount}</strong>.</p>
      ${paymentLinkHtml}
      <p>Trân trọng,<br />Healthcare Booking</p>
    </body>
    </html>
  `;

  await sendEmail({
    to: patientEmail,
    subject: 'Yêu cầu thanh toán chênh lệch đổi bác sĩ - Healthcare Booking',
    html,
  });
};

module.exports = {
  sendBookingConfirmation,
  sendBookingCancellation,
  sendDoctorNewBookingEmail,
  sendDoctorBookingCancelledEmail,
  sendDoctorReminderEmail,
  sendAdminPaymentEmail,
  sendAdminRefundEmail,
  sendPatientRefundEmail,
  sendAdminErrorEmail,
  sendPatientPaymentSuccessEmail,
  sendPatientPaymentFailedEmail,
  sendPasswordResetEmail,
  sendPrescriptionEmail,
  sendBookingRescheduledToPatient,
  sendBookingReschedulePaymentRequired,
};
