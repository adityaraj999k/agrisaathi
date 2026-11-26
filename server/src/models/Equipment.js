import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const equipmentSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: {
      type: String,
      enum: ['tractor', 'harvester', 'rotavator', 'seed_drill', 'sprayer', 'irrigation_pump', 'laser_leveler', 'other'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    modelDescription: { type: String, trim: true, maxlength: 600, default: '' },
    hourlyRate: { type: Number, required: true, min: 50 },
    dailyRate: { type: Number, required: true, min: 200 },
    location: { type: String, required: true, trim: true, index: true },
    availabilityNote: { type: String, trim: true, default: 'Available all week' },
    terms: { type: String, trim: true, maxlength: 400, default: 'Operator optional; fuel billed separately.' },
    images: [{ type: String }],
    status: {
      type: String,
      enum: ['available', 'maintenance', 'inactive'],
      default: 'available',
      index: true,
    },
  },
  { timestamps: true }
);

equipmentSchema.index({ category: 1, location: 1, status: 1 });

export const Equipment = createHybridModel('Equipment', equipmentSchema);
