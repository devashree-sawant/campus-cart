import mongoose from 'mongoose';
import { MARKETPLACE_CATEGORIES } from '../utils/constants.js';

const wantedPostSchema = new mongoose.Schema(
  {
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Wanted item title is required'],
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      enum: MARKETPLACE_CATEGORIES,
      required: true,
    },
    maxBudget: {
      type: Number,
      required: [true, 'Maximum budget is required'],
      min: [1, 'Budget must be greater than 0'],
    },
    urgency: {
      type: String,
      trim: true,
      default: 'Needed this week',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    status: {
      type: String,
      enum: ['Open', 'Fulfilled', 'Closed'],
      default: 'Open',
    },
  },
  { timestamps: true }
);

const WantedPost = mongoose.model('WantedPost', wantedPostSchema);
export default WantedPost;
