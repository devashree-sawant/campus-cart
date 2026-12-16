import Listing from '../models/Listing.js';
import Report from '../models/Report.js';
import Wishlist from '../models/Wishlist.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  deleteCloudinaryAsset,
  uploadImageBuffer,
} from '../utils/cloudinaryUpload.js';
import {
  LISTING_CONDITIONS,
  LISTING_STATUSES,
  MARKETPLACE_CATEGORIES,
} from '../utils/constants.js';

export const getListings = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    condition,
    minPrice,
    maxPrice,
    status = 'Available',
    seller,
    sort = 'newest',
    page = 1,
    limit = 20,
  } = req.query;

  const filter = {};

  if (status && status !== 'All') {
    filter.status = status;
  } else {
    filter.status = { $ne: 'Removed' };
  }

  if (category && category !== 'All') {
    if (!MARKETPLACE_CATEGORIES.includes(category)) {
      throw new ApiError(400, 'Invalid marketplace category filter.');
    }
    filter.category = category;
  }

  if (condition && condition !== 'All') {
    if (!LISTING_CONDITIONS.includes(condition)) {
      throw new ApiError(400, 'Invalid condition filter.');
    }
    filter.condition = condition;
  }

  if (seller) {
    filter.seller = seller;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (Number.isNaN(min) || min < 0) {
        throw new ApiError(400, 'minPrice must be a non-negative number.');
      }
      filter.price.$gte = min;
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (Number.isNaN(max) || max < 0) {
        throw new ApiError(400, 'maxPrice must be a non-negative number.');
      }
      filter.price.$lte = max;
    }
  }

  if (q && q.trim()) {
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
      { location: regex },
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    popular: { views: -1, createdAt: -1 },
  };
  const sortQuery = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [listings, total] = await Promise.all([
    Listing.find(filter)
      .populate('seller', 'name hostel department year verified trustScore')
      .sort(sortQuery)
      .skip(skip)
      .limit(limitNum),
    Listing.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    listings,
  });
});

export const getListingById = asyncHandler(async (req, res) => {
  const listing = await Listing.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  ).populate('seller', 'name hostel department year verified trustScore reviewCount');

  if (!listing || listing.status === 'Removed') {
    throw new ApiError(404, 'Listing not found.');
  }

  res.status(200).json({
    success: true,
    listing,
  });
});

export const createListing = asyncHandler(async (req, res) => {
  const { title, description, price, originalPrice, negotiable, category, condition, location } =
    req.body;

  if (!MARKETPLACE_CATEGORIES.includes(category)) {
    throw new ApiError(
      400,
      `Category must be one of: ${MARKETPLACE_CATEGORIES.join(', ')}`
    );
  }

  if (!LISTING_CONDITIONS.includes(condition)) {
    throw new ApiError(
      400,
      `Condition must be one of: ${LISTING_CONDITIONS.join(', ')}`
    );
  }

  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    throw new ApiError(400, 'Price must be a valid non-negative number.');
  }

  const uploadedImages = [];
  if (Array.isArray(req.files) && req.files.length > 0) {
    for (const file of req.files) {
      const uploaded = await uploadImageBuffer(file.buffer);
      uploadedImages.push(uploaded);
    }
  }

  const listing = await Listing.create({
    title,
    description,
    price: numericPrice,
    originalPrice: originalPrice ? Number(originalPrice) : undefined,
    negotiable:
      negotiable === undefined
        ? true
        : negotiable === true || negotiable === 'true',
    category,
    condition,
    location: location || req.user.hostel || 'Main Campus',
    images: uploadedImages,
    seller: req.user._id,
    isSeeded: false,
    listingType: 'user-created',
    collegeName: req.user.campusName || 'Campus Hub',
  });

  await listing.populate('seller', 'name hostel department year verified trustScore');

  res.status(201).json({
    success: true,
    listing,
  });
});

export const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing || listing.status === 'Removed') {
    throw new ApiError(404, 'Listing not found.');
  }

  // Strict ownership check: users may only edit their own listings
  if (!listing.seller || listing.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are only allowed to edit your own listings.');
  }

  const editableFields = [
    'title',
    'description',
    'price',
    'originalPrice',
    'negotiable',
    'category',
    'condition',
    'location',
    'status',
  ];

  for (const field of editableFields) {
    if (req.body[field] !== undefined) {
      if (field === 'category' && !MARKETPLACE_CATEGORIES.includes(req.body.category)) {
        throw new ApiError(400, 'Invalid marketplace category.');
      }
      if (field === 'condition' && !LISTING_CONDITIONS.includes(req.body.condition)) {
        throw new ApiError(400, 'Invalid listing condition.');
      }
      if (field === 'status' && !LISTING_STATUSES.includes(req.body.status)) {
        throw new ApiError(400, 'Invalid listing status.');
      }
      listing[field] = req.body[field];
    }
  }

  await listing.save();

  res.status(200).json({
    success: true,
    listing,
  });
});

export const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  // Strict ownership check: users may only delete their own listings
  if (!listing.seller || listing.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are only allowed to delete your own listings.');
  }

  for (const img of listing.images || []) {
    if (img.publicId) {
      await deleteCloudinaryAsset(img.publicId);
    }
  }

  await Promise.all([
    Wishlist.deleteMany({ listing: listing._id }),
    listing.deleteOne(),
  ]);

  res.status(200).json({
    success: true,
    message: 'Listing deleted successfully.',
  });
});

export const reportListing = asyncHandler(async (req, res) => {
  const { reason, details } = req.body;
  const listing = await Listing.findById(req.params.id);
  if (!listing || listing.status === 'Removed') {
    throw new ApiError(404, 'Listing not found.');
  }

  const report = await Report.create({
    listing: listing._id,
    reportedBy: req.user._id,
    reason,
    details: details || '',
  });

  res.status(201).json({
    success: true,
    message: 'Listing report submitted for moderation.',
    report,
  });
});
