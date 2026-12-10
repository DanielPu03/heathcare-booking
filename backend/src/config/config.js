require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV ,
  
  database: {
    host: process.env.DB_HOST ,
    port: process.env.DB_PORT ,
    database: process.env.DB_NAME ,
    username: process.env.DB_USER ,
    password: process.env.DB_PASSWORD ,
    dialect: 'mysql',
    logging: false,
  },
  
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    resetSecret: process.env.JWT_RESET_SECRET ,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ,
    resetExpiresIn: process.env.JWT_RESET_EXPIRES_IN || '15m',
  },
  
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  
  email: {
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT || 587,
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
  },
};

module.exports.development = {
  host: process.env.DB_HOST ,
  port: process.env.DB_PORT ,
  database: process.env.DB_NAME ,
  username: process.env.DB_USER ,
  password: process.env.DB_PASSWORD,
  dialect: 'mysql',
  logging: false,
};
