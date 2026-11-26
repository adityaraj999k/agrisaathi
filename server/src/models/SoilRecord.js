import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const soilRecordSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plot', default: null, index: true },
    crop: { type: String, required: true, trim: true },
    soilType: { type: String, required: true, trim: true },
    testDate: { type: Date, default: Date.now },
    units: { type: String, enum: ['kg/ha', 'ppm'], default: 'kg/ha' },
    readings: {
      pH: { type: Number, required: true, min: 3.5, max: 9.5 },
      N: { type: Number, required: true, min: 0, max: 1000 },
      P: { type: Number, required: true, min: 0, max: 500 },
      K: { type: Number, required: true, min: 0, max: 1000 },
    },
    advisorOutput: {
      overallStatus: { type: String, required: true },
      pHAssessment: { type: Object, required: true },
      nutrientGaps: [{ type: Object }],
      fertilizerGuidance: [{ type: Object }],
      referenceRanges: { type: Object, required: true },
      uncertaintyNotes: [{ type: String }],
      safetyDisclaimer: { type: String, required: true },
    },
    sourceVersion: { type: String, default: 'ICAR-STCR-Reference-v1.0 (2025)' },
  },
  { timestamps: true }
);

soilRecordSchema.index({ ownerId: 1, plotId: 1, testDate: -1 });

export const SoilRecord = createHybridModel('SoilRecord', soilRecordSchema);
