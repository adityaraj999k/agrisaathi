import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const plotSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    area: { type: Number, required: true, min: 0.05, max: 10000 },
    unit: { type: String, enum: ['acres', 'hectares'], default: 'acres' },
    region: { type: String, required: true, trim: true },
    soilType: {
      type: String,
      enum: ['alluvial', 'loamy', 'clay', 'sandy', 'black', 'red'],
      required: true,
    },
    pH: { type: Number, min: 3.5, max: 9.5, default: null },
    N: { type: Number, min: 0, max: 1000, default: null },
    P: { type: Number, min: 0, max: 500, default: null },
    K: { type: Number, min: 0, max: 1000, default: null },
    water: {
      type: String,
      enum: ['rainfed', 'limited_irrigation', 'canal', 'tubewell', 'drip'],
      default: 'limited_irrigation',
    },
    season: {
      type: String,
      enum: ['Kharif', 'Rabi', 'Zaid'],
      default: 'Kharif',
    },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    archived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

plotSchema.index({ ownerId: 1, archived: 1 });

export const Plot = createHybridModel('Plot', plotSchema);
