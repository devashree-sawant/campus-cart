import WantedPost from '../models/WantedPost.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { MARKETPLACE_CATEGORIES } from '../utils/constants.js';

export const getWantedPosts = asyncHandler(async (req, res) => {
  const { q, category, status = 'Open' } = req.query;
  const filter = {};

  if (status && status !== 'All') {
    filter.status = status;
  }
  if (category && category !== 'All') {
    if (!MARKETPLACE_CATEGORIES.includes(category)) {
      throw new ApiError(400, 'Invalid category filter.');
    }
    filter.category = category;
  }
  if (q && q.trim()) {
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const posts = await WantedPost.find(filter)
    .populate('buyer', 'name hostel department year verified')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    posts,
  });
});

export const createWantedPost = asyncHandler(async (req, res) => {
  const { title, category, maxBudget, urgency, description } = req.body;

  if (!MARKETPLACE_CATEGORIES.includes(category)) {
    throw new ApiError(400, 'Invalid marketplace category.');
  }

  const budgetNum = Number(maxBudget);
  if (Number.isNaN(budgetNum) || budgetNum <= 0) {
    throw new ApiError(400, 'maxBudget must be greater than 0.');
  }

  const post = await WantedPost.create({
    buyer: req.user._id,
    title,
    category,
    maxBudget: budgetNum,
    urgency: urgency || 'Needed this week',
    description: description || '',
  });

  res.status(201).json({
    success: true,
    post,
  });
});

export const deleteWantedPost = asyncHandler(async (req, res) => {
  const post = await WantedPost.findById(req.params.id);
  if (!post) {
    throw new ApiError(404, 'Wanted post not found.');
  }

  if (post.buyer.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only delete your own wanted posts.');
  }

  await post.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Wanted post deleted.',
  });
});
