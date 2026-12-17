import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateObjectId(paramName = 'id') {
  return (req, res, next) => {
    const val = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(val)) {
      return next(new ApiError(400, `Invalid ObjectId parameter: ${paramName}`));
    }
    return next();
  };
}

export function requireFields(fields) {
  return (req, res, next) => {
    const missing = fields.filter((field) => {
      const value = req.body?.[field];
      return value === undefined || value === null || String(value).trim() === '';
    });

    if (missing.length > 0) {
      return next(
        new ApiError(400, `Missing required fields: ${missing.join(', ')}`)
      );
    }
    return next();
  };
}
