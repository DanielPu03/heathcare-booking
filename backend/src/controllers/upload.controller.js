const catchAsync = require('../utils/catchAsync');
const { sendResponse } = require('../utils/response');
const { getFilePath } = require('../services/upload.service');
const { uploadImage } = require('../utils/cloudinary');

const uploadSingle = catchAsync(async (req, res) => {
  if (!req.file) {
    return sendResponse(res, 400, false, 'No file uploaded', null);
  }

  const fileUrl = getFilePath(req.file.filename, req.file.fieldname.replace('Image', '').replace('Files', ''));
  
  sendResponse(res, 200, true, 'File uploaded successfully', {
    filename: req.file.filename,
    url: fileUrl,
  });
});

const uploadSingleCloudinary = catchAsync(async (req, res) => {
  if (!req.file) {
    return sendResponse(res, 400, false, 'No file uploaded', null);
  }

  const result = await uploadImage(req.file.path);
  
  sendResponse(res, 200, true, 'Image uploaded to Cloudinary successfully', result);
});

const uploadMultiple = catchAsync(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return sendResponse(res, 400, false, 'No files uploaded', null);
  }

  const files = req.files.map((file) => ({
    filename: file.filename,
    url: getFilePath(file.filename, file.fieldname.replace('Image', '').replace('Files', '')),
  }));

  sendResponse(res, 200, true, 'Files uploaded successfully', { files });
});

module.exports = {
  uploadSingle,
  uploadSingleCloudinary,
  uploadMultiple,
};
