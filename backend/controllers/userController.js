import Listing from '../models/Listing.js';
import User from '../models/User.js';
import UserBadge from '../models/UserBadge.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    'name studentId department year hostel campusName bio verified trustScore reviewCount createdAt'
  );

  if (!user) {
    throw new ApiError(404, 'Student profile not found.');
  }

  const [listings, badges] = await Promise.all([
    Listing.find({ seller: user._id, status: { $ne: 'Removed' } }).sort({
      createdAt: -1,
    }),
    UserBadge.find({ user: user._id }).populate('badge'),
  ]);

  res.status(200).json({
    success: true,
    profile: user,
    listings,
    badges: badges.map((ub) => ub.badge),
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = ['name', 'department', 'year', 'hostel', 'bio'];
  const updates = {};

  for (const field of allowedUpdates) {
    if (req.body[field] !== undefined) {
      updates[field] = String(req.body[field]).trim();
    }
  }

  if (updates.name !== undefined && updates.name.length < 2) {
    throw new ApiError(400, 'Name must be at least 2 characters.');
  }

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  }).select('-password');

  res.status(200).json({
    success: true,
    user: updated,
  });
});
