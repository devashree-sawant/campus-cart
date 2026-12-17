import Badge from '../models/Badge.js';
import Listing from '../models/Listing.js';
import Notification from '../models/Notification.js';
import Report from '../models/Report.js';
import User from '../models/User.js';
import UserBadge from '../models/UserBadge.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { REPORT_STATUSES } from '../utils/constants.js';

export const getAdminOverview = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    unverifiedUsers,
    totalListings,
    pendingReports,
    categoryBreakdown,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ verified: false }),
    Listing.countDocuments({ status: { $ne: 'Removed' } }),
    Report.countDocuments({ status: 'Pending' }),
    Listing.aggregate([
      { $match: { status: { $ne: 'Removed' } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    overview: {
      totalUsers,
      unverifiedUsers,
      totalListings,
      pendingReports,
      categoryBreakdown,
    },
  });
});

export const getReports = asyncHandler(async (req, res) => {
  const reports = await Report.find()
    .populate('listing', 'title status seller')
    .populate('reportedBy', 'name email studentId')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    reports,
  });
});

export const resolveReport = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!REPORT_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid report status: ${status}`);
  }

  const report = await Report.findById(req.params.id);
  if (!report) {
    throw new ApiError(404, 'Report not found.');
  }

  report.status = status;
  report.reviewedBy = req.user._id;
  report.reviewedAt = new Date();
  await report.save();

  if (status === 'Removed') {
    await Listing.findByIdAndUpdate(report.listing, { status: 'Removed' });
  }

  res.status(200).json({
    success: true,
    report,
  });
});

export const listUsersForModeration = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select('-password')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    users,
  });
});

export const verifyStudentAccount = asyncHandler(async (req, res) => {
  const { verified } = req.body;
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { verified: Boolean(verified) },
    { new: true }
  ).select('-password');

  if (!user) {
    throw new ApiError(404, 'Student user not found.');
  }

  if (user.verified) {
    await Notification.create({
      user: user._id,
      type: 'system',
      title: 'Campus Passport Verified',
      body: 'Your student account has been verified by campus moderators.',
      link: '/profile',
    });
  }

  res.status(200).json({
    success: true,
    user,
  });
});

export const toggleUserSuspension = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'Admins cannot suspend their own account.');
  }

  user.isSuspended = !user.isSuspended;
  await user.save();

  res.status(200).json({
    success: true,
    user,
  });
});

export const createBadge = asyncHandler(async (req, res) => {
  const { code, name, description, icon, tier } = req.body;
  const badge = await Badge.create({ code, name, description, icon, tier });

  res.status(201).json({
    success: true,
    badge,
  });
});

export const awardBadgeToUser = asyncHandler(async (req, res) => {
  const { userId, badgeId } = req.body;
  const [user, badge] = await Promise.all([
    User.findById(userId),
    Badge.findById(badgeId),
  ]);

  if (!user) throw new ApiError(404, 'User not found.');
  if (!badge) throw new ApiError(404, 'Badge not found.');

  const userBadge = await UserBadge.findOneAndUpdate(
    { user: userId, badge: badgeId },
    { user: userId, badge: badgeId, awardedBy: req.user._id },
    { upsert: true, new: true }
  );

  await Notification.create({
    user: user._id,
    type: 'badge',
    title: `New Campus Badge Earned: ${badge.name}`,
    body: badge.description,
    link: '/profile',
  });

  res.status(201).json({
    success: true,
    userBadge,
  });
});
