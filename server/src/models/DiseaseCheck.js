import mongoose from 'mongoose';
import { createHybridModel } from '../config/localStore.js';

const diseaseCheckSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plot', default: null },
    cropHint: { type: String, trim: true, default: '' },
    imageRef: { type: String, required: true },
    originalName: { type: String, default: 'leaf-upload.jpg' },
    consentStored: { type: Boolean, default: true },
    predictions: [
      {
        label: { type: String, required: true },
        confidence: { type: Number, required: true },
        isLowConfidence: { type: Boolean, default: false },
      },
    ],
    topPrediction: {
      label: { type: String, required: true },
      confidence: { type: Number, required: true },
      isLowConfidence: { type: Boolean, default: false },
      statusMessage: { type: String, default: '' },
    },
    guidance: {
      symptoms: [{ type: String }],
      preventionSteps: [{ type: String }],
      cautionNote: { type: String, default: '' },
    },
    modelVersion: { type: String, required: true },
    inferenceSource: { type: String, enum: ['fastapi_ml', 'fallback_screening'], default: 'fallback_screening' },
  },
  { timestamps: true }
);

diseaseCheckSchema.index({ ownerId: 1, createdAt: -1 });

export const DiseaseCheck = createHybridModel('DiseaseCheck', diseaseCheckSchema);
