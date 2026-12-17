import mongoose from 'mongoose';
import { EXCHANGE_STATUSES } from '../utils/constants.js';

const exchangeSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
      index: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    offeredPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    meetupLocation: {
      type: String,
      trim: true,
      default: 'Central Library Steps',
    },
    meetupTime: {
      type: Date,
    },
    status: {
      type: String,
      enum: EXCHANGE_STATUSES,
      default: 'Pending',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

const Exchange = mongoose.model('Exchange', exchangeSchema);
export default Exchange;
