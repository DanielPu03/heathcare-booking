const getBookingConfirmationEmail = (data) => {
  const { patientName, doctorName, date, time, token, clinicName } = data;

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
        .token-box {
          background: #fff3cd;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
          text-align: center;
          font-weight: bold;
          font-size: 18px;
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
          <h1>Booking Confirmed!</h1>
          <p>Your appointment has been successfully scheduled</p>
        </div>
        <div class="content">
          <p>Dear <strong>${patientName}</strong>,</p>
          <p>Your booking has been confirmed. Here are the details:</p>
          
          <div class="info-box">
            <p><strong>Doctor:</strong> ${doctorName}</p>
            <p><strong>Clinic:</strong> ${clinicName}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Time:</strong> ${time}</p>
          </div>
          
          <div class="token-box">
            Your Booking Token: ${token}
          </div>
          
          <p>Please save this token and present it when you arrive at the clinic.</p>
          <p>If you need to cancel or reschedule, please contact us at least 24 hours before your appointment.</p>
          
          <div class="footer">
            <p>&copy; 2025 Healthcare Booking. All rights reserved.</p>
            <p>This is an automated email, please do not reply.</p>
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
          <h1>Booking Cancelled</h1>
          <p>Your appointment has been cancelled</p>
        </div>
        <div class="content">
          <p>Dear <strong>${patientName}</strong>,</p>
          <p>Your booking has been successfully cancelled. Here were the details:</p>
          
          <div class="info-box">
            <p><strong>Doctor:</strong> ${doctorName}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Time:</strong> ${time}</p>
          </div>
          
          <p>If you did not request this cancellation, please contact our support team immediately.</p>
          
          <div class="footer">
            <p>&copy; 2025 Healthcare Booking. All rights reserved.</p>
            <p>This is an automated email, please do not reply.</p>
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
};
