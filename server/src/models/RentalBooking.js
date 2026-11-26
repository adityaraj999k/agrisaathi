import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const rentalBookingSchema = new mongoose.Schema(
  {
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    equipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true, index: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true, index: true },
    rateType: { type: String, enum: ['daily', 'hourly'], default: 'daily' },
    estimatedUnits: { type: Number, default: 1, min: 1 },
    totalEstimatedCost: { type: Number, required: true, min: 0 },
    purpose: { type: String, trim: true, maxlength: 300, default: '' },
    status: {
      type: String,
      enum: ['requested', 'approved', 'rejected', 'completed', 'cancelled'],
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

rentalBookingSchema.index({ equipmentId: 1, startDate: 1, endDate: 1, status: 1 });

export const RentalBooking = createHybridModel('RentalBooking', rentalBookingSchema);
