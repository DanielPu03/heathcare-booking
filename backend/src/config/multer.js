const multer = require('multer');
const path = require('path');
const { cloudinary, createCloudinaryStorage } = require('./cloudinary');

// Cloudinary storage for all files
const cloudinaryStorage = (fieldname) => {
  let folder = 'general';
  
  if (fieldname === 'userImage') {
    folder = 'users';
  } else if (fieldname === 'clinicImage') {
    folder = 'clinics';
  } else if (fieldname === 'specialtyImage') {
    folder = 'specialties';
  } else if (fieldname === 'historyFiles') {
    folder = 'histories';
  }
  
  return createCloudinaryStorage(folder);
};

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, JPG, PNG, GIF, PDF, DOC, DOCX are allowed.'));
  }
};

// Upload middleware for images (Cloudinary)
const uploadImage = (fieldname) => {
  return multer({
    storage: cloudinaryStorage(fieldname),
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|gif/;
      const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = allowedTypes.test(file.mimetype);

      if (mimetype && extname) {
        return cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only JPEG, JPG, PNG, GIF are allowed for images.'));
      }
    },
  }).single(fieldname);
};

// Upload middleware for files (Cloudinary)
const uploadFile = multer({
  storage: cloudinaryStorage('historyFiles'),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX are allowed for files.'));
    }
  },
});

// Legacy upload (Cloudinary for all)
const upload = multer({
  storage: cloudinaryStorage('general'),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter,
});

module.exports = upload;
module.exports.uploadImage = uploadImage;
module.exports.uploadFile = uploadFile;
module.exports.cloudinary = cloudinary;
