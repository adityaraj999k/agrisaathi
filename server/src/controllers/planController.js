import { CropCatalog } from '../models/CropCatalog.js';
import { CropPlan } from '../models/CropPlan.js';
import { AppError } from '../middleware/errorHandler.js';
import { optimizePlanSchema, savePlanSchema } from '../validators/schemas.js';
import { runCropOptimization } from '../services/optimizerService.js';

export async function optimize(req, res, next) {
  try {
    const params = optimizePlanSchema.parse(req.body);
    const catalog = await CropCatalog.find().lean();
    const result = runCropOptimization(catalog, params);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function listPlans(req, res, next) {
  try {
    const plans = await CropPlan.find({ ownerId: req.user._id })
      .populate('plotId', 'name area unit region')
      .sort({ createdAt: -1 });
    res.json({ plans });
  } catch (err) {
    next(err);
  }
}

export async function savePlan(req, res, next) {
  try {
    const data = savePlanSchema.parse(req.body);
    const plan = await CropPlan.create({ ...data, ownerId: req.user._id });
    res.status(201).json({ plan });
  } catch (err) {
    next(err);
  }
}

export async function getPlan(req, res, next) {
  try {
    const plan = await CropPlan.findById(req.params.id).populate('plotId', 'name area unit region');
    if (!plan) throw new AppError('Crop plan not found.', 404);
    if (plan.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('Access denied to this crop plan.', 403);
    }
    res.json({ plan });
  } catch (err) {
    next(err);
  }
}

export async function deletePlan(req, res, next) {
  try {
    const plan = await CropPlan.findById(req.params.id);
    if (!plan) throw new AppError('Crop plan not found.', 404);
    if (plan.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('Access denied.', 403);
    }
    await plan.deleteOne();
    res.json({ message: 'Crop plan deleted.' });
  } catch (err) {
    next(err);
  }
}
