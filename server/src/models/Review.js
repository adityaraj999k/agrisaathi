import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const reviewSchema = new mongoose.Schema(
  {
    reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetType: { type: String, enum: ['order', 'rental'], required: true },
    transactionRef: { type: mongoose.Schema.Types.ObjectId, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 400, default: '' },
  },
  { timestamps: true }
);

// Prevent duplicate reviews for the same transaction by the same reviewer
reviewSchema.index({ reviewerId: 1, targetType: 1, transactionRef: 1 }, { unique: true });

export const Review = createHybridModel('Review', reviewSchema);
