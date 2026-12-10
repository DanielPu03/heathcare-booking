const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const cron = require('node-cron');

const config = require('./config/config');
const { testConnection, sequelize } = require('./config/database');
const errorHandler = require('./middlewares/errorHandler');
const validateEnv = require('./config/validateEnv');
const { Booking, Payment, Schedule } = require('./models');
const { Op } = require('sequelize');
const { loadTimeSlots } = require('./services/schedule.service');
const bookingService = require('./services/booking.service');

const app = express();

const swaggerDocument = YAML.load(path.join(__dirname, '../swagger/swagger.yaml'));

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: config.clientUrl,
  credentials: true,
}));

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  message: 'Too many auth requests from this IP, please try again later.',
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 1000, 
  skip: (req) => req.path.startsWith('/api/auth'),
  message: 'Too many requests from this IP, please try again later.',
});

app.use('/api/auth', authLimiter);
app.use('/api', apiLimiter);

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use('/uploads', express.static('uploads'));

// Cookie parser
app.use(cookieParser());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    data: { timestamp: new Date().toISOString() },
  });
});

// API routes
app.use('/api', require('./routes'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    data: null,
  });
});

app.use(errorHandler);

const startServer = async () => {
  try {
    validateEnv();
    await testConnection();
    await loadTimeSlots();

    // Cron job to mark expired bookings by date
    cron.schedule('0 * * * *', async () => {
      try {
        const now = new Date();
        const expiredBookings = await Booking.findAll({
          where: {
            date: {
              [require('sequelize').Op.lt]: now,
            },
            statusId: ['S1', 'S2'], 
          },
        });

        if (expiredBookings.length > 0) {
          await Booking.update(
            { statusId: 'S7' }, 
            {
              where: {
                id: expiredBookings.map(b => b.id),
              },
            }
          );
        }
      } catch (error) {
        console.error('Error marking expired bookings:', error);
      }
    });

    // Cron job to cancel VNPay bookings not paid within 15 minutes
    cron.schedule('* * * * *', async () => {
      try {
        const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
        const pendingPayments = await Payment.findAll({
          where: {
            paymentMethod: 'PM_VNPAY',
            paymentStatus: 'P_PENDING',
            createdAt: { [Op.lt]: fifteenMinutesAgo },
          },
          include: [
            {
              model: Booking,
              as: 'booking',
              where: { statusId: 'S1' },
            },
          ],
        });

        for (const payment of pendingPayments) {
          const booking = payment.booking;
          if (!booking) continue;

          await booking.update({ statusId: 'S4' });
          await payment.update({ paymentStatus: 'P_FAILED' });

          const schedule = await Schedule.findOne({
            where: {
              doctorId: booking.doctorId,
              clinicId: booking.clinicId,
              date: booking.date,
              timeType: booking.timeType,
            },
          });

          if (schedule && schedule.currentNumber > 0) {
            await schedule.decrement('currentNumber');
            await schedule.reload();
            if (schedule.currentNumber < schedule.maxNumber && schedule.status !== 'AVAILABLE') {
              await schedule.update({ status: 'AVAILABLE' });
            }
          }
        }
      } catch (error) {
        console.error('Error cancelling unpaid VNPay bookings:', error);
      }
    });

    // Cron job to expire Payment VNPay pending bookings not paid within 15 minutes
    cron.schedule('* * * * *', async () => {
      try {
        const now = new Date();
        const expiredPayments = await Payment.findAll({
          where: {
            paymentMethod: 'PM_VNPAY',
            paymentStatus: 'P_PENDING',
            bookingId: null,
            expiresAt: { [Op.lt]: now },
          },
        });

        for (const payment of expiredPayments) {
          try {
            const data = payment.metadata ? JSON.parse(payment.metadata) : {};
            const schedule = await Schedule.findOne({
              where: {
                doctorId: data.doctorId,
                clinicId: data.clinicId,
                date: data.date,
                timeType: data.timeType,
              },
            });

            if (schedule) {
              await bookingService.releaseSchedule(schedule);
            }
            await payment.update({ paymentStatus: 'P_FAILED' });
          } catch (error) {
            console.error('[cron] Error expiring payment pending:', payment.id, error);
          }
        }
      } catch (error) {
        console.error('Error cancelling expired payment pending bookings:', error);
      }
    });
    
    app.listen(config.port, () => {
      console.log(`Server is running on port http://localhost:${config.port}`);
      console.log(`API Document at http://localhost:${config.port}/api-docs`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
