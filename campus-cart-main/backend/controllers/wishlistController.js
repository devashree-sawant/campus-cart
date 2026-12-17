import Listing from '../models/Listing.js';
import Wishlist from '../models/Wishlist.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyWishlist = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id })
    .populate({
      path: 'listing',
      populate: { path: 'seller', select: 'name hostel verified' },
    })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    items,
  });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  const listing = await Listing.findById(listingId);
  if (!listing || listing.status === 'Removed') {
    throw new ApiError(404, 'Listing not found.');
  }

  const entry = await Wishlist.findOneAndUpdate(
    { user: req.user._id, listing: listingId },
    { user: req.user._id, listing: listingId },
    { upsert: true, new: true }
  );

  res.status(201).json({
    success: true,
    item: entry,
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  await Wishlist.findOneAndDelete({ user: req.user._id, listing: listingId });

  res.status(200).json({
    success: true,
    message: 'Removed from wishlist.',
  });
});
