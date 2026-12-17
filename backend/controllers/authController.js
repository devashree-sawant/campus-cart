import { env } from '../config/env.js';
import User from '../models/User.js';
import UserBadge from '../models/UserBadge.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/jwt.js';
import { isValidEmail } from '../middleware/validateMiddleware.js';

function sanitizeUser(userDoc) {
  return {
    id: userDoc._id,
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role,
    studentId: userDoc.studentId,
    department: userDoc.department,
    year: userDoc.year,
    hostel: userDoc.hostel,
    campusName: userDoc.campusName,
    bio: userDoc.bio,
    verified: userDoc.verified,
    trustScore: userDoc.trustScore,
    reviewCount: userDoc.reviewCount,
    createdAt: userDoc.createdAt,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, studentId, department, year, hostel, campusName } =
    req.body;

  if (!isValidEmail(email)) {
    throw new ApiError(400, 'Please provide a valid college email address.');
  }

  if (typeof password !== 'string' || password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters long.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const domain = normalizedEmail.split('@')[1];
  if (
    env.allowedCollegeDomains.length > 0 &&
    !env.allowedCollegeDomains.includes(domain)
  ) {
    throw new ApiError(
      403,
      `Registration is restricted to approved college domains: ${env.allowedCollegeDomains.join(', ')}`
    );
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this college email already exists.');
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    studentId,
    department,
    year,
    hostel,
    campusName,
    role: 'student',
  });

  const token = signToken({ id: user._id, role: user.role });

  res.status(201).json({
    success: true,
    message: 'Student account registered successfully.',
    token,
    user: sanitizeUser(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!isValidEmail(email) || !password) {
    throw new ApiError(400, 'Valid email and password are required.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    '+password'
  );
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.isSuspended) {
    throw new ApiError(403, 'This account has been suspended by campus admins.');
  }

  const token = signToken({ id: user._id, role: user.role });

  res.status(200).json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const badges = await UserBadge.find({ user: req.user._id }).populate('badge');

  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
    badges: badges.map((ub) => ({
      id: ub._id,
      awardedAt: ub.awardedAt,
      badge: ub.badge,
    })),
  });
});
