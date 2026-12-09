import Exchange from '../models/Exchange.js';
import Listing from '../models/Listing.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { EXCHANGE_STATUSES } from '../utils/constants.js';

export const getMyExchanges = asyncHandler(async (req, res) => {
  const exchanges = await Exchange.find({
    $or: [{ buyer: req.user._id }, { seller: req.user._id }],
  })
    .populate('listing', 'title price status images')
    .populate('buyer', 'name hostel verified')
    .populate('seller', 'name hostel verified')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    exchanges,
  });
});

export const createExchange = asyncHandler(async (req, res) => {
  const { listingId, offeredPrice, meetupLocation, meetupTime, notes } = req.body;

  const listing = await Listing.findById(listingId);
  if (!listing || listing.status === 'Removed') {
    throw new ApiError(404, 'Listing not found.');
  }

  if (listing.status !== 'Available') {
    throw new ApiError(400, 'This listing is no longer available for exchange.');
  }

  if (listing.seller.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot propose an exchange on your own listing.');
  }

  const priceNum = Number(offeredPrice ?? listing.price);
  if (Number.isNaN(priceNum) || priceNum < 0) {
    throw new ApiError(400, 'offeredPrice must be a valid non-negative number.');
  }

  const exchange = await Exchange.create({
    listing: listing._id,
    buyer: req.user._id,
    seller: listing.seller,
    offeredPrice: priceNum,
    meetupLocation: meetupLocation || listing.location,
    meetupTime: meetupTime ? new Date(meetupTime) : undefined,
    notes: notes || '',
  });

  await Notification.create({
    user: listing.seller,
    type: 'exchange',
    title: 'New Exchange Offer',
    body: `${req.user.name} offered ₹${priceNum} for "${listing.title}"`,
    link: '/dashboard',
  });

  res.status(201).json({
    success: true,
    exchange,
  });
});

export const updateExchangeStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!EXCHANGE_STATUSES.includes(status)) {
    throw new ApiError(
      400,
      `Status must be one of: ${EXCHANGE_STATUSES.join(', ')}`
    );
  }

  const exchange = await Exchange.findById(req.params.id);
  if (!exchange) {
    throw new ApiError(404, 'Exchange record not found.');
  }

  const isBuyer = exchange.buyer.toString() === req.user._id.toString();
  const isSeller = exchange.seller.toString() === req.user._id.toString();
  if (!isBuyer && !isSeller) {
    throw new ApiError(
      403,
      'Only the buyer or seller can update this exchange.'
    );
  }

  if (status === 'Accepted' && !isSeller) {
    throw new ApiError(403, 'Only the seller can accept an exchange offer.');
  }

  exchange.status = status;
  await exchange.save();

  if (status === 'Completed') {
    await Listing.findByIdAndUpdate(exchange.listing, { status: 'Sold' });
  } else if (status === 'Accepted') {
    await Listing.findByIdAndUpdate(exchange.listing, { status: 'Reserved' });
  }

  res.status(200).json({
    success: true,
    exchange,
  });
});
