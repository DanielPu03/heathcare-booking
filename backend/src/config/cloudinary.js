const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Upload image from URL to Cloudinary
const uploadFromUrl = async (imageUrl, folder = 'healthcare') => {
  try {
    const result = await cloudinary.uploader.upload(imageUrl, {
      folder,
      allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
    });
    return result.secure_url;
  } catch (error) {
    throw error;
  }
};

module.exports = { cloudinary, uploadFromUrl };
