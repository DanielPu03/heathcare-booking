const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');

const config = require('./config/config');
const { testConnection } = require('./config/database');
const errorHandler = require('./middlewares/errorHandler');
const validateEnv = require('./config/validateEnv');

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: config.clientUrl,
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: config.nodeEnv === 'development' ? 1000 : 100, // Higher limit for development
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Static files for uploads
app.use('/uploads', express.static('uploads'));

// Cookie parser
app.use(cookieParser());

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Healthcare Booking API',
    endpoints: {
      health: '/health',
      api: '/api',
    },
  });
});

// Health check endpoint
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

// Global error handler
app.use(errorHandler);

const startServer = async () => {
  try {
    validateEnv();
    await testConnection();
    app.listen(config.port, () => {
      console.log(`Server is running on http://localhost:${config.port} in ${config.nodeEnv} mode`);
      console.log(`API available at http://localhost:${config.port}/api`);
    });
  } catch (error) {
    console.error('Kết nối thất bại', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
