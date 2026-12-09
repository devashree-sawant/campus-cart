import cloudinary, { getCloudinaryStatus } from '../config/cloudinary.js';
import { ApiError } from './ApiError.js';

/**
 * Uploads a single multer file buffer to Cloudinary.
 * Refuses with 503 if Cloudinary credentials are not configured yet.
 */
export async function uploadImageBuffer(fileBuffer, folder = 'campus-cart/listings') {
  const { configured } = getCloudinaryStatus();
  if (!configured) {
    throw new ApiError(
      503,
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.'
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }],
      },
      (error, result) => {
        if (error) {
          return reject(
            new ApiError(502, `Cloudinary upload failed: ${error.message}`)
          );
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(fileBuffer);
  });
}

export async function deleteCloudinaryAsset(publicId) {
  const { configured } = getCloudinaryStatus();
  if (!configured || !publicId) return;
  await cloudinary.uploader.destroy(publicId);
}
