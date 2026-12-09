import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

function getJwtSecret() {
  if (!env.jwtSecret) {
    throw new ApiError(
      503,
      'JWT authentication is not configured. Set JWT_SECRET in backend/.env.'
    );
  }
  return env.jwtSecret;
}

export function signToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: env.jwtExpiresIn,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
