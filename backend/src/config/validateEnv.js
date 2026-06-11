require('dotenv').config();

const requiredEnvVars = [
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'CLIENT_URL',
  'EMAIL_HOST',
  'EMAIL_PORT',
  'EMAIL_USER',
  'EMAIL_PASS',
];

const validateEnv = () => {
  const missingVars = requiredEnvVars.filter((varName) => {
    if (varName === 'DB_PASSWORD') return false; // Allow empty password
    return !process.env[varName];
  });

  if (missingVars.length > 0) {
    console.error('Missing required environment variables:');
    missingVars.forEach((varName) => console.error(`   - ${varName}`));
    console.error('\nPlease create a .env file with all required variables.');
    console.error('You can copy .env.example to .env and fill in the values.');
    process.exit(1);
  }

  // Validate port
  const port = parseInt(process.env.PORT, 10);
  if (isNaN(port) || port < 1 || port > 65535) {
    console.error('Invalid PORT value. Must be between 1 and 65535.');
    process.exit(1);
  }

  // Validate JWT secrets length
  if (process.env.JWT_ACCESS_SECRET.length < 32) {
    console.error('JWT_ACCESS_SECRET must be at least 32 characters long.');
    process.exit(1);
  }

  if (process.env.JWT_REFRESH_SECRET.length < 32) {
    console.error('JWT_REFRESH_SECRET must be at least 32 characters long.');
    process.exit(1);
  }
};

module.exports = validateEnv;
