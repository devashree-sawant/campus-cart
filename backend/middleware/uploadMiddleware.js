import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!file.mimetype || !ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype.toLowerCase())) {
    return cb(
      new ApiError(
        400,
        'Invalid image file type. Only JPEG, PNG, WEBP, and GIF images are allowed.'
      ),
      false
    );
  }
  return cb(null, true);
};

export const uploadImages = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per image
    files: 4,
  },
});
