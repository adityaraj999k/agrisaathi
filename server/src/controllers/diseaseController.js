import fs from 'fs';
import path from 'path';
import { DiseaseCheck } from '../models/DiseaseCheck.js';
import { AppError } from '../middleware/errorHandler.js';
import { screenCropImage } from '../services/diseaseService.js';
import { env } from '../config/env.js';

export async function checkDisease(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError('Please upload a leaf or plant image (JPEG, PNG, or WEBP).', 400);
    }

    const consentStored = req.body.consentStored !== 'false';
    const cropHint = (req.body.cropHint || '').trim();
    const plotId = req.body.plotId || null;

    const result = await screenCropImage({
      filePath: req.file.path,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      cropHint,
    });

    if (!consentStored) {
      // Remove uploaded file immediately if user opted out of storage
      fs.unlink(req.file.path, () => {});
      return res.json({
        stored: false,
        result: {
          ...result,
          imageRef: null,
          originalName: req.file.originalname,
        },
      });
    }

    const record = await DiseaseCheck.create({
      ownerId: req.user._id,
      plotId: plotId || null,
      cropHint,
      imageRef: `/api/uploads/${req.file.filename}`,
      originalName: req.file.originalname,
      consentStored: true,
      predictions: result.predictions,
      topPrediction: result.topPrediction,
      guidance: result.guidance,
      modelVersion: result.modelVersion,
      inferenceSource: result.inferenceSource,
    });

    res.status(201).json({ stored: true, record });
  } catch (err) {
    if (req.file?.path) {
      fs.unlink(req.file.path, () => {});
    }
    next(err);
  }
}

export async function listHistory(req, res, next) {
  try {
    const checks = await DiseaseCheck.find({ ownerId: req.user._id })
      .populate('plotId', 'name')
      .sort({ createdAt: -1 });
    res.json({ checks });
  } catch (err) {
    next(err);
  }
}

export async function deleteCheck(req, res, next) {
  try {
    const check = await DiseaseCheck.findById(req.params.id);
    if (!check) throw new AppError('Disease check record not found.', 404);
    if (check.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('Access denied.', 403);
    }

    if (check.imageRef && (check.imageRef.startsWith('/api/uploads/') || check.imageRef.startsWith('/uploads/'))) {
      const filename = path.basename(check.imageRef);
      fs.unlink(path.join(env.uploadDir, filename), () => {});
    }
    await check.deleteOne();
    res.json({ message: 'Disease screening record and image deleted.' });
  } catch (err) {
    next(err);
  }
}
