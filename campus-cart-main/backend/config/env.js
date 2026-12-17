import dotenv from 'dotenv';

dotenv.config();

const PLACEHOLDER_PATTERNS = [
  /^your_/i,
  /^replace_with_/i,
  /^generate_/i,
  /<username>/i,
  /<password>/i,
  /<cluster-url>/i,
];

export function isConfiguredValue(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(trimmed));
}

const nodeEnv = process.env.NODE_ENV || 'development';
const rawClientUrls = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((u) => u.trim().replace(/\/+$/, ''))
  .filter(Boolean);

if (nodeEnv !== 'production' && !rawClientUrls.includes('http://localhost:5173')) {
  rawClientUrls.push('http://localhost:5173');
}

const rawMongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  clientUrls: rawClientUrls,
  mongoUri: isConfiguredValue(rawMongoUri) ? rawMongoUri.trim() : null,
  jwtSecret: isConfiguredValue(process.env.JWT_SECRET)
    ? process.env.JWT_SECRET.trim()
    : null,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  allowedCollegeDomains: (process.env.ALLOWED_COLLEGE_DOMAINS || '')
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean),
  cloudinary: {
    cloudName: isConfiguredValue(process.env.CLOUDINARY_CLOUD_NAME)
      ? process.env.CLOUDINARY_CLOUD_NAME.trim()
      : null,
    apiKey: isConfiguredValue(process.env.CLOUDINARY_API_KEY)
      ? process.env.CLOUDINARY_API_KEY.trim()
      : null,
    apiSecret: isConfiguredValue(process.env.CLOUDINARY_API_SECRET)
      ? process.env.CLOUDINARY_API_SECRET.trim()
      : null,
  },
};
