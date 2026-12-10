const path = require('path');
const fs = require('fs');

const getFilePath = (filename, type) => {
  const baseUrl = `http://localhost:${process.env.PORT || 5000}`;
  const folderMap = {
    user: 'users',
    clinic: 'clinics',
    specialty: 'specialties',
    history: 'histories',
  };
  const folder = folderMap[type] || type;
  return `${baseUrl}/uploads/${folder}/${filename}`;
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
