import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { verifyToken } from '../utils/jwt.js';
import User from '../models/User.js';

export function requireDbConnection(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(
        503,
        'Database is not connected. Configure MONGODB_URI in backend environment variables to enable database operations.'
      )
    );
  }
  return next();
}

export async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authentication required. Missing Bearer token.'));
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    return next(new ApiError(401, 'Invalid or expired authentication token.'));
  }

  if (mongoose.connection.readyState !== 1) {
    return next(
      new ApiError(
        503,
        'Database is not connected. Cannot verify user session without MongoDB.'
      )
    );
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    return next(new ApiError(401, 'User account no longer exists.'));
  }

  if (user.isSuspended) {
    return next(new ApiError(403, 'This student account has been suspended.'));
  }

  req.user = user;
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Admin privileges are required for this action.'));
  }
  return next();
}
