import mongoose from 'mongoose';
import {
  LISTING_CONDITIONS,
  LISTING_STATUSES,
  MARKETPLACE_CATEGORIES,
} from '../utils/constants.js';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Listing title is required'],
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 2000,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    originalPrice: {
      type: Number,
      min: [0, 'Original price cannot be negative'],
    },
    negotiable: {
      type: Boolean,
      default: true,
    },
    category: {
      type: String,
      enum: MARKETPLACE_CATEGORIES,
      required: [true, 'Category is required'],
    },
    condition: {
      type: String,
      enum: LISTING_CONDITIONS,
      required: [true, 'Condition is required'],
    },
    location: {
      type: String,
      trim: true,
      default: 'Main Campus',
    },
    images: {
      type: [imageSchema],
      default: [],
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    isSeeded: {
      type: Boolean,
      default: false,
      index: true,
    },
    listingType: {
      type: String,
      enum: ['seeded', 'user-created'],
      default: 'user-created',
    },
    seedKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    collegeName: {
      type: String,
      trim: true,
      default: 'Campus Hub',
    },
    demoSeller: {
      name: { type: String, trim: true, default: '' },
      label: { type: String, trim: true, default: '' },
    },
    status: {
      type: String,
      enum: LISTING_STATUSES,
      default: 'Available',
      index: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

listingSchema.index({ title: 'text', description: 'text', location: 'text' });
listingSchema.index({ category: 1, condition: 1, price: 1 });

const Listing = mongoose.model('Listing', listingSchema);
export default Listing;
