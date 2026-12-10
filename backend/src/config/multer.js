const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('./cloudinary');

const createUploadDir = (dir) => {
  const uploadPath = path.join(__dirname, '../../uploads', dir);
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }
  return uploadPath;
};

const cloudinaryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'healthcare',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
    public_id: (req, file) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      return file.fieldname + '-' + uniqueSuffix;
    },
  },
});

const localStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads';
    
    if (file.fieldname === 'userImage') {
      uploadPath = createUploadDir('users');
    } else if (file.fieldname === 'clinicImage') {
      uploadPath = createUploadDir('clinics');
    } else if (file.fieldname === 'specialtyImage') {
      uploadPath = createUploadDir('specialties');
    } else if (file.fieldname === 'historyFiles') {
      uploadPath = createUploadDir('histories');
    } else {
      uploadPath = createUploadDir('general');
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  },
});

const storage = process.env.CLOUDINARY_CLOUD_NAME ? cloudinaryStorage : localStorage;

const historyFileStorage = localStorage;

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

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, 
  },
  fileFilter: fileFilter,
});

const uploadHistoryFiles = multer({
  storage: historyFileStorage,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
  fileFilter: fileFilter,
});

module.exports = upload;
module.exports.uploadHistoryFiles = uploadHistoryFiles;
