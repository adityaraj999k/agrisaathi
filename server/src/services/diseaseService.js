import fs from 'fs';
import { env } from '../config/env.js';
import { DISEASE_KNOWLEDGE } from '../data/diseaseKnowledgeData.js';

const LOW_CONFIDENCE_THRESHOLD = 0.65;

/**
 * Module E — AI Crop Disease Screening Service
 * Calls isolated Python FastAPI inference service if available;
 * gracefully falls back to a transparent demo screening mode if the Python microservice is offline.
 */
export async function screenCropImage({ filePath, originalName, mimetype, cropHint = '' }) {
  // Attempt live Python FastAPI inference
  try {
    const fileBuffer = fs.readFileSync(filePath);
    const form = new FormData();
    const blob = new Blob([fileBuffer], { type: mimetype || 'image/jpeg' });
    form.append('file', blob, originalName || 'leaf.jpg');
    if (cropHint) form.append('crop_hint', cropHint);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), env.aiServiceTimeoutMs);

    // Read bound service URL at request runtime (Vercel service bindings inject AI_SERVICE_URL at runtime)
    const aiBaseUrl = process.env.AI_SERVICE_URL || env.aiServiceUrl;
    const predictUrl = new URL('/api/predict', aiBaseUrl);

    const response = await fetch(predictUrl, {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (response.ok) {
      const data = await response.json();
      const top = data.top_prediction;
      const isLowConfidence = top.confidence < LOW_CONFIDENCE_THRESHOLD || top.label === 'Uncertain / Low Confidence';
      const guidanceKey = isLowConfidence ? 'Uncertain / Low Confidence' : top.label;
      const guidance = DISEASE_KNOWLEDGE[guidanceKey] || DISEASE_KNOWLEDGE['Uncertain / Low Confidence'];

      return {
        predictions: data.predictions,
        topPrediction: {
          label: top.label,
          confidence: top.confidence,
          isLowConfidence,
          statusMessage: isLowConfidence
            ? 'Low confidence (<65%): Model cannot reliably identify the issue. Please consult a local agronomist / KVK.'
            : 'Screening completed. Review symptoms and cautious prevention steps below.',
        },
        guidance,
        modelVersion: data.model_version || 'agrisaathi-leaf-v1',
        inferenceSource: 'fastapi_ml',
      };
    }
  } catch {
    // Fall through cleanly to documented fallback
  }

  // Deterministic transparent fallback when Python FastAPI service is offline
  const nameLower = `${originalName} ${cropHint}`.toLowerCase();
  let topLabel = 'Leaf Blight / Fungal Spot';
  let topConf = 0.74;

  if (nameLower.includes('healthy')) {
    topLabel = 'Healthy Leaf';
    topConf = 0.86;
  } else if (nameLower.includes('rust')) {
    topLabel = 'Yellow Rust / Leaf Rust';
    topConf = 0.78;
  } else if (nameLower.includes('mildew')) {
    topLabel = 'Powdery Mildew';
    topConf = 0.73;
  } else if (nameLower.includes('yellow') || nameLower.includes('dry') || nameLower.includes('chlorosis')) {
    topLabel = 'Nutrient Chlorosis / Moisture Stress';
    topConf = 0.69;
  } else if (nameLower.includes('blur') || nameLower.includes('unknown') || nameLower.includes('test')) {
    topLabel = 'Uncertain / Low Confidence';
    topConf = 0.48;
  }

  const isLowConfidence = topConf < LOW_CONFIDENCE_THRESHOLD || topLabel === 'Uncertain / Low Confidence';
  const predictions = [
    { label: topLabel, confidence: topConf, isLowConfidence },
    { label: 'Nutrient Chlorosis / Moisture Stress', confidence: +(Math.max(0.08, (1 - topConf) * 0.6)).toFixed(2), isLowConfidence: true },
    { label: 'Healthy Leaf', confidence: +(Math.max(0.05, (1 - topConf) * 0.4)).toFixed(2), isLowConfidence: true },
  ];

  const guidance = DISEASE_KNOWLEDGE[isLowConfidence ? 'Uncertain / Low Confidence' : topLabel] || DISEASE_KNOWLEDGE['Uncertain / Low Confidence'];

  return {
    predictions,
    topPrediction: {
      label: topLabel,
      confidence: topConf,
      isLowConfidence,
      statusMessage: isLowConfidence
        ? 'Low confidence or offline fallback: Model cannot reliably identify the issue. Please seek local KVK expert review.'
        : 'Fallback screening mode (Python AI service offline). Results are illustrative only; verify with a local extension officer.',
    },
    guidance,
    modelVersion: 'fallback-heuristic-v1 (AI service offline)',
    inferenceSource: 'fallback_screening',
  };
}
