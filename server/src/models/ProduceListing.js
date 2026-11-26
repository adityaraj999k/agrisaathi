import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const produceListingSchema = new mongoose.Schema(
  {
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    crop: { type: String, required: true, trim: true, index: true },
    variety: { type: String, trim: true, default: '' },
    quantity: { type: Number, required: true, min: 0.1 },
    quantityRemaining: { type: Number, required: true, min: 0 },
    unit: { type: String, enum: ['kg', 'quintal', 'ton', 'crate'], default: 'quintal' },
    price: { type: Number, required: true, min: 1 },
    availabilityDate: { type: Date, required: true },
    qualityDescription: { type: String, trim: true, maxlength: 600, default: '' },
    region: { type: String, required: true, trim: true, index: true },
    images: [{ type: String }],
    status: {
      type: String,
      enum: ['active', 'paused', 'sold', 'removed'],
      default: 'active',
      index: true,
    },
    moderationNote: { type: String, default: '' },
  },
  { timestamps: true }
);

produceListingSchema.index({ status: 1, crop: 1, region: 1 });

export const ProduceListing = createHybridModel('ProduceListing', produceListingSchema);
