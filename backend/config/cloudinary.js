import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

const { cloudName, apiKey, apiSecret } = env.cloudinary;
const isConfigured = Boolean(cloudName && apiKey && apiSecret);

if (isConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  console.log('[Cloudinary] Credentials loaded.');
} else {
  console.warn(
    '[Cloudinary] Not configured (CLOUDINARY_* env variables missing). Image uploads require credentials.'
  );
}

export function getCloudinaryStatus() {
  return {
    configured: isConfigured,
    connected: isConfigured,
  };
}

export default cloudinary;
