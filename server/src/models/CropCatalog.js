import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const cropCatalogSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    localNames: {
      hi: { type: String, default: '' },
      pa: { type: String, default: '' },
    },
    category: {
      type: String,
      enum: ['cereal', 'pulse', 'oilseed', 'cash_crop', 'vegetable', 'fodder'],
      default: 'cereal',
    },
    seasons: [{ type: String, enum: ['Kharif', 'Rabi', 'Zaid'], required: true }],
    regions: [{ type: String }],
    soilTypes: [{ type: String }],
    pHRange: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    waterRequirement: { type: String, enum: ['low', 'medium', 'high'], required: true },
    waterMm: { type: Number, required: true },
    durationDays: { type: Number, required: true },
    nutrientNeeds: {
      nKgPerHa: { type: Number, required: true },
      pKgPerHa: { type: Number, required: true },
      kKgPerHa: { type: Number, required: true },
    },
    costAssumptionsPerAcre: {
      seed: { type: Number, required: true },
      fertilizer: { type: Number, required: true },
      labor: { type: Number, required: true },
      irrigation: { type: Number, required: true },
      machinery: { type: Number, required: true },
      other: { type: Number, default: 1500 },
    },
    expectedYieldQuintalsPerAcre: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    referencePricePerQuintal: { type: Number, required: true },
    marketNote: { type: String, default: '' },
    riskLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    dataSource: { type: String, required: true },
    sourceDate: { type: String, required: true },
  },
  { timestamps: true }
);

cropCatalogSchema.index({ seasons: 1, waterRequirement: 1 });

export const CropCatalog = createHybridModel('CropCatalog', cropCatalogSchema);
