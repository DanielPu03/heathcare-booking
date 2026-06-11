const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dcbdgqa6q',
  api_key: process.env.CLOUDINARY_API_KEY || '716436452344896',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'XNIVQUpkvv9I-78EpvMpWyrWMao',
});

// Create Cloudinary storage for Multer
const createCloudinaryStorage = (folder) => {
  return new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
      return {
        folder: folder,
        resource_type: 'auto',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'doc', 'docx'],
        public_id: `${file.fieldname}-${Date.now()}-${Math.round(Math.random() * 1E9)}`,
      };
    },
  });
};

module.exports = {
  cloudinary,
  createCloudinaryStorage,
};
