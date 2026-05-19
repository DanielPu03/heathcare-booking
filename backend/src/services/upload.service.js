const path = require('path');
const fs = require('fs');

const getFilePath = (filename, type) => {
  const baseUrl = process.env.CLIENT_URL || 'http://localhost:5000';
  return `${baseUrl}/uploads/${type}/${filename}`;
};

const deleteFile = (filePath) => {
  const fullPath = path.join(__dirname, '../../', filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

module.exports = {
  getFilePath,
  deleteFile,
};
