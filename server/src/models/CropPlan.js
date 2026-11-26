import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const cropPlanSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plot', default: null },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    season: { type: String, enum: ['Kharif', 'Rabi', 'Zaid'], required: true },
    inputs: {
      budget: { type: Number, default: 0 },
      landAcres: { type: Number, default: 0 },
      waterBudgetMm: { type: Number, default: null },
      constraintType: { type: String, enum: ['budget', 'land', 'multi_heuristic'], default: 'budget' },
    },
    algorithm: {
      type: String,
      enum: ['recommendation', 'greedy', 'knapsack_dp', 'multi_heuristic'],
      required: true,
    },
    selectedCrops: [
      {
        cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'CropCatalog' },
        cropName: { type: String, required: true },
        allocatedAcres: { type: Number, required: true },
        estimatedCost: { type: Number, required: true },
        estimatedRevenue: { type: Number, required: true },
        estimatedProfit: { type: Number, required: true },
        waterMm: { type: Number, default: 0 },
      },
    ],
    estimates: {
      totalCost: { type: Number, required: true },
      totalRevenue: { type: Number, required: true },
      totalProfit: { type: Number, required: true },
      usedAcres: { type: Number, required: true },
      usedWaterMm: { type: Number, default: 0 },
    },
    comparison: {
      greedyProfit: { type: Number, default: null },
      knapsackProfit: { type: Number, default: null },
    },
    assumptions: [{ type: String }],
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

cropPlanSchema.index({ ownerId: 1, createdAt: -1 });

export const CropPlan = createHybridModel('CropPlan', cropPlanSchema);
