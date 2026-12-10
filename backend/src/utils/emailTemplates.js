const getBookingConfirmationEmail = (data) => {
  const { patientName, patientPhone, doctorName, date, time, token, clinicName, isConfirmation, paymentMethod, paymentStatus, amount, bookingCode } = data;

  const headerTitle = isConfirmation ? 'Lịch khám đã được xác nhận!' : 'Đặt lịch khám thành công!';
  const headerSubtitle = isConfirmation ? 'Bác sĩ đã xác nhận lịch khám của bạn' : 'Đơn đặt lịch của bạn đã được ghi nhận';
  const message = isConfirmation
    ? 'Lịch khám của bạn đã được bác sĩ xác nhận. Dưới đây là chi tiết:'
    : 'Đơn đặt lịch của bạn đã được ghi nhận và đang chờ bác sĩ xác nhận. Dưới đây là chi tiết:';
  const statusBox = isConfirmation
    ? `<div class="status-box">
            <p style="color: #28a745; font-weight: bold;">✓ Đã xác nhận bởi bác sĩ</p>
          </div>`
    : `<div class="status-box">
            <p style="color: #ffc107; font-weight: bold;">⏳ Đang chờ bác sĩ xác nhận</p>
          </div>`;
  const footerMessage = isConfirmation
    ? 'Vui lòng đến trước 15 phút để hoàn tất thủ tục đăng ký. Mang theo CCCD/CMND và thẻ bảo hiểm y tế (nếu có).'
    : 'Bạn sẽ nhận được email xác nhận khi bác sĩ chấp nhận lịch khám. Nếu bạn cần hủy hoặc đổi lịch, vui lòng liên hệ ít nhất 24 giờ trước thời gian hẹn.';

  const paymentBox = paymentMethod
    ? `<div class="info-box">
            <p><strong>Phương thức thanh toán:</strong> ${paymentMethod}</p>
            ${paymentStatus ? `<p><strong>Trạng thái thanh toán:</strong> ${paymentStatus}</p>` : ''}
            ${amount ? `<p><strong>Số tiền:</strong> ${amount}</p>` : ''}
          </div>`
    : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, ${isConfirmation ? '#28a745' : '#667eea'} 0%, ${isConfirmation ? '#20c997' : '#764ba2'} 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid ${isConfirmation ? '#28a745' : '#667eea'};
        }
        .token-box {
          background: #fff3cd;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
          text-align: center;
          font-weight: bold;
          font-size: 18px;
        }
        .status-box {
          background: white;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
          text-align: center;
          border: 2px solid ${isConfirmation ? '#28a745' : '#ffc107'};
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${headerTitle}</h1>
          <p>${headerSubtitle}</p>
        </div>
        <div class="content">
          <p>Chào <strong>${patientName}</strong>,</p>
          <p>${message}</p>
          
          ${statusBox}
          
          <div class="info-box">
            <p><strong>Bệnh nhân:</strong> ${patientName}</p>
            <p><strong>Số điện thoại:</strong> ${patientPhone || 'Chưa cập nhật'}</p>
            <p><strong>Bác sĩ:</strong> ${doctorName}</p>
            <p><strong>Phòng khám:</strong> ${clinicName}</p>
            <p><strong>Mã phiếu khám:</strong> ${bookingCode}</p>
            <p><strong>Ngày:</strong> ${date}</p>
            <p><strong>Giờ:</strong> ${time}</p>
          </div>
          
          
          
          ${paymentBox}
          
          <p>${footerMessage}</p>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getBookingCancellationEmail = (data) => {
  const { patientName, doctorName, date, time } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #f5576c;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Lịch khám đã bị hủy</h1>
          <p>Đặt lịch của bạn đã được hủy thành công</p>
        </div>
        <div class="content">
          <p>Chào <strong>${patientName}</strong>,</p>
          <p>Lịch khám của bạn đã được hủy thành công. Dưới đây là thông tin chi tiết:</p>
          
          <div class="info-box">
            <p><strong>Bác sĩ:</strong> ${doctorName}</p>
            <p><strong>Ngày:</strong> ${date}</p>
            <p><strong>Giờ:</strong> ${time}</p>
          </div>
          
          <p>Nếu bạn không yêu cầu hủy lịch này, vui lòng liên hệ đội ngũ hỗ trợ ngay lập tức.</p>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getDoctorNewBookingEmail = (data) => {
  const { doctorName, patientName, patientPhone, date, time, clinicName, bookingCode } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #667eea;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Lịch khám mới</h1>
          <p>Bạn có một lịch khám mới cần xác nhận</p>
        </div>
        <div class="content">
          <p>Chào <strong>${doctorName}</strong>,</p>
          <p>Bạn có một lịch khám mới từ bệnh nhân. Vui lòng xác nhận lịch này:</p>
          
          <div class="info-box">
            <p><strong>Bệnh nhân:</strong> ${patientName}</p>
            <p><strong>SĐT:</strong> ${patientPhone || 'Chưa cập nhật'}</p>
            <p><strong>Mã đặt lịch:</strong> ${bookingCode}</p>
            <p><strong>Phòng khám:</strong> ${clinicName}</p>
            <p><strong>Ngày:</strong> ${date}</p>
            <p><strong>Giờ:</strong> ${time}</p>
          </div>
          
          <p>Vui lòng đăng nhập vào hệ thống để xác nhận hoặc hủy lịch này.</p>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getDoctorBookingCancelledEmail = (data) => {
  const { doctorName, patientName, date, time } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #f5576c;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Lịch khám đã bị hủy</h1>
          <p>Bệnh nhân đã hủy lịch khám</p>
        </div>
        <div class="content">
          <p>Chào <strong>${doctorName}</strong>,</p>
          <p>Lịch khám của bạn đã bị hủy bởi bệnh nhân:</p>
          
          <div class="info-box">
            <p><strong>Bệnh nhân:</strong> ${patientName}</p>
            <p><strong>Ngày:</strong> ${date}</p>
            <p><strong>Giờ:</strong> ${time}</p>
          </div>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getDoctorReminderEmail = (data) => {
  const { doctorName, patientName, patientPhone, date, time, clinicName } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #f5576c;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Nhắc nhở lịch khám</h1>
          <p>Lịch khám sắp diễn ra</p>
        </div>
        <div class="content">
          <p>Chào <strong>${doctorName}</strong>,</p>
          <p>Bạn có một lịch khám sắp diễn ra:</p>
          
          <div class="info-box">
            <p><strong>Bệnh nhân:</strong> ${patientName}</p>
            <p><strong>SĐT:</strong> ${patientPhone || 'Chưa cập nhật'}</p>
            <p><strong>Phòng khám:</strong> ${clinicName}</p>
            <p><strong>Ngày:</strong> ${date}</p>
            <p><strong>Giờ:</strong> ${time}</p>
          </div>
          
          <p>Vui lòng chuẩn bị đầy đủ hồ sơ bệnh án trước khi khám.</p>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getAdminPaymentEmail = (data) => {
  const { adminName, patientName, amount, bookingCode, paymentMethod } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #28a745;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Thanh toán thành công</h1>
          <p>Thông báo thanh toán</p>
        </div>
        <div class="content">
          <p>Chào <strong>${adminName}</strong>,</p>
          <p>Có một thanh toán mới thành công:</p>
          
          <div class="info-box">
            <p><strong>Bệnh nhân:</strong> ${patientName}</p>
            <p><strong>Số tiền:</strong> ${amount}</p>
            <p><strong>Mã đặt lịch:</strong> ${bookingCode}</p>
            <p><strong>Phương thức:</strong> ${paymentMethod}</p>
          </div>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getAdminRefundEmail = (data) => {
  const { adminName, patientName, amount, bookingCode, reason } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #f5576c;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Yêu cầu hoàn tiền</h1>
          <p>Thông báo hoàn tiền</p>
        </div>
        <div class="content">
          <p>Chào <strong>${adminName}</strong>,</p>
          <p>Có một yêu cầu hoàn tiền mới:</p>
          
          <div class="info-box">
            <p><strong>Bệnh nhân:</strong> ${patientName}</p>
            <p><strong>Số tiền:</strong> ${amount}</p>
            <p><strong>Mã đặt lịch:</strong> ${bookingCode}</p>
            <p><strong>Lý do:</strong> ${reason}</p>
          </div>
          
          <p>Vui lòng đăng nhập vào hệ thống để xử lý yêu cầu này.</p>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getPatientRefundEmail = (data) => {
  const { patientName, amount, bookingCode, doctorName, appointmentDate, appointmentTime } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #667eea;
        }
        .success-box {
          background: #d4edda;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #28a745;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Hoàn tiền thành công</h1>
          <p>Thông báo hoàn tiền</p>
        </div>
        <div class="content">
          <p>Chào <strong>${patientName}</strong>,</p>
          <p>Chúng tôi xin thông báo rằng tiền của bạn đã được hoàn thành công:</p>
          
          <div class="info-box">
            <p><strong>Mã đặt lịch:</strong> ${bookingCode}</p>
            <p><strong>Bác sĩ:</strong> ${doctorName}</p>
            <p><strong>Ngày khám:</strong> ${appointmentDate}</p>
            <p><strong>Giờ khám:</strong> ${appointmentTime}</p>
          </div>

          <div class="success-box">
            <p><strong>Số tiền hoàn:</strong> ${amount}</p>
            <p>Tiền đã được hoàn về tài khoản của bạn.</p>
          </div>
          
          <p>Nếu bạn có bất kỳ câu hỏi nào, vui lòng liên hệ với chúng tôi.</p>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getAdminErrorEmail = (data) => {
  const { adminName, errorType, errorMessage, timestamp } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .error-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #dc3545;
          font-family: monospace;
          white-space: pre-wrap;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Lỗi hệ thống</h1>
          <p>Cảnh báo lỗi hệ thống</p>
        </div>
        <div class="content">
          <p>Chào <strong>${adminName}</strong>,</p>
          <p>Đã xảy ra lỗi trong hệ thống:</p>
          
          <div class="info-box">
            <p><strong>Loại lỗi:</strong> ${errorType}</p>
            <p><strong>Thời gian:</strong> ${timestamp}</p>
          </div>
          
          <div class="error-box">${errorMessage}</div>
          
          <p>Vui lòng kiểm tra và xử lý lỗi này càng sớm càng tốt.</p>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getPatientPaymentSuccessEmail = (data) => {
  const { patientName, doctorName, date, time, amount, bookingCode, clinicName } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #28a745;
        }
        .success-box {
          background: #d4edda;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
          text-align: center;
          font-weight: bold;
          color: #155724;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Thanh toán thành công</h1>
          <p>Đặt lịch của bạn đã được xác nhận</p>
        </div>
        <div class="content">
          <p>Chào <strong>${patientName}</strong>,</p>
          <p>Thanh toán của bạn đã được xử lý thành công. Dưới đây là thông tin chi tiết:</p>
          
          <div class="success-box">
            Thanh toán thành công!
          </div>
          
          <div class="info-box">
            <p><strong>Mã đặt lịch:</strong> ${bookingCode}</p>
            <p><strong>Bác sĩ:</strong> ${doctorName}</p>
            <p><strong>Phòng khám:</strong> ${clinicName}</p>
            <p><strong>Ngày:</strong> ${date}</p>
            <p><strong>Giờ:</strong> ${time}</p>
            <p><strong>Số tiền:</strong> ${amount}</p>
          </div>
          
          <p>Vui lòng đến trước 15 phút để hoàn tất thủ tục đăng ký. Mang theo CCCD/CMND và thẻ bảo hiểm y tế (nếu có).</p>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getPatientPaymentFailedEmail = (data) => {
  const { patientName, doctorName, date, time, bookingCode, reason } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #dc3545;
        }
        .error-box {
          background: #f8d7da;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
          text-align: center;
          font-weight: bold;
          color: #721c24;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Thanh toán thất bại</h1>
          <p>Không thể xử lý thanh toán</p>
        </div>
        <div class="content">
          <p>Chào <strong>${patientName}</strong>,</p>
          <p>Thanh toán của bạn đã không thành công. Dưới đây là thông tin chi tiết:</p>
          
          <div class="error-box">
            Thanh toán thất bại
          </div>
          
          <div class="info-box">
            <p><strong>Mã đặt lịch:</strong> ${bookingCode}</p>
            <p><strong>Bác sĩ:</strong> ${doctorName}</p>
            <p><strong>Ngày:</strong> ${date}</p>
            <p><strong>Giờ:</strong> ${time}</p>
            <p><strong>Lý do:</strong> ${reason}</p>
          </div>
          
          <p>Vui lòng thử thanh toán lại hoặc liên hệ đội ngũ hỗ trợ để được giúp đỡ.</p>
          
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getPasswordResetEmail = (data) => {
  const { firstName, resetUrl } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          font-family: Arial, sans-serif;
          line-height: 1.6;
          color: #333;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 30px;
          text-align: center;
          border-radius: 10px 10px 0 0;
        }
        .content {
          background: #f9f9f9;
          padding: 30px;
          border-radius: 0 0 10px 10px;
        }
        .info-box {
          background: white;
          padding: 20px;
          border-radius: 5px;
          margin: 20px 0;
          border-left: 4px solid #667eea;
        }
        .btn {
          display: inline-block;
          padding: 12px 24px;
          background: #667eea;
          color: white;
          text-decoration: none;
          border-radius: 5px;
          margin: 20px 0;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Đặt lại mật khẩu</h1>
          <p>Healthcare Booking</p>
        </div>
        <div class="content">
          <p>Chào <strong>${firstName}</strong>,</p>
          <p>Bạn vừa yêu cầu đặt lại mật khẩu. Nhấn vào nút bên dưới để tiếp tục:</p>
          <div class="info-box">
            <a href="${resetUrl}" class="btn">Đặt lại mật khẩu</a>
            <p>Hoặc copy link sau vào trình duyệt:</p>
            <p>${resetUrl}</p>
            <p><em>Link có hiệu lực trong 15 phút.</em></p>
          </div>
          <p>Nếu bạn không yêu cầu, vui lòng bỏ qua email này.</p>
          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getPrescriptionEmail = (data) => {
  const { patientName, doctorName, clinicName, specialtyName, date, reexaminationDate } = data;

  const reexaminationText = reexaminationDate
    ? `<p><strong>Lịch hẹn tái khám:</strong> ${new Date(reexaminationDate).toLocaleDateString('vi-VN')}</p>`
    : '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Đơn thuốc - Healthcare Booking</title>
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Đơn thuốc của bạn</h2>
        <p>Xin chào ${patientName},</p>
        <p>Bác sĩ <strong>${doctorName}</strong> đã kê đơn thuốc cho bạn sau buổi khám ngày ${date}.</p>

        <div style="background: #f9f9f9; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Phòng khám:</strong> ${clinicName || 'Chưa cập nhật'}</p>
          <p><strong>Chuyên khoa:</strong> ${specialtyName || 'Chưa cập nhật'}</p>
          <p><strong>Ngày khám:</strong> ${date}</p>
          ${reexaminationText}
        </div>

        <p>Vui lòng đăng nhập hệ thống để xem chi tiết đơn thuốc.</p>

        <p style="font-size: 12px; color: #666; margin-top: 24px;">
          &copy; 2026 Healthcare Booking. Đây là email tự động, vui lòng không trả lời.
        </p>
      </div>
    </body>
    </html>
  `;
};

const getBookingRescheduledToPatientEmail = (data) => {
  const { patientName, oldDoctorName, doctorName, clinicName, date, time, bookingCode, reason } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #667eea; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Lịch khám đã được đổi bác sĩ</h1>
          <p>Vui lòng xác nhận lịch khám mới</p>
        </div>
        <div class="content">
          <p>Chào <strong>${patientName}</strong>,</p>
          <p>Lịch khám của bạn đã được Admin sắp xếp lại bác sĩ mới. Vui lòng đăng nhập để xác nhận hoặc từ chối lịch khám mới.</p>

          <div class="info-box">
            <p><strong>Mã phiếu khám:</strong> ${bookingCode}</p>
            <p><strong>Phòng khám:</strong> ${clinicName}</p>
            <p><strong>Bác sĩ cũ:</strong> ${oldDoctorName}</p>
            <p><strong>Bác sĩ mới:</strong> ${doctorName}</p>
            <p><strong>Ngày khám:</strong> ${date}</p>
            <p><strong>Giờ khám:</strong> ${time}</p>
            ${reason ? `<p><strong>Lý do:</strong> ${reason}</p>` : ''}
          </div>

          <p style="background: #fff3cd; padding: 15px; border-radius: 5px; font-weight: bold; text-align: center;">
            Vui lòng xác nhận lịch khám mới trong vòng 24 giờ.
          </p>

          <div class="footer">
            <p>&copy; 2026 Healthcare Booking</p>
            <p>Đây là email tự động, vui lòng không trả lời.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = {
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
};
