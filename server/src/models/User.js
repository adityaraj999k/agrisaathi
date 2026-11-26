import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
    phone: { type: String, trim: true, sparse: true, unique: true },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['farmer', 'buyer', 'equipment_owner', 'admin'],
      default: 'farmer',
      index: true,
    },
    language: { type: String, enum: ['en', 'hi', 'pa'], default: 'en' },
    region: { type: String, trim: true, default: '' },
    villageOrDistrict: { type: String, trim: true, default: '' },
    shareExactLocation: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isActive: 1 });

export const User = createHybridModel('User', userSchema);
