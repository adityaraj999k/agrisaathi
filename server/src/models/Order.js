import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const orderSchema = new mongoose.Schema(
  {
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProduceListing', required: true, index: true },
    quantity: { type: Number, required: true, min: 0.1 },
    offeredPricePerUnit: { type: Number, required: true, min: 1 },
    message: { type: String, trim: true, maxlength: 400, default: '' },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'requested',
      index: true,
    },
    timeline: [
      {
        status: { type: String, required: true },
        note: { type: String, default: '' },
        actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

orderSchema.index({ buyerId: 1, createdAt: -1 });
orderSchema.index({ sellerId: 1, createdAt: -1 });

export const Order = createHybridModel('Order', orderSchema);
