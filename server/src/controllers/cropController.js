import { CropCatalog } from '../models/CropCatalog.js';
import { Plot } from '../models/Plot.js';
import { AppError } from '../middleware/errorHandler.js';
import { cropRecommendSchema } from '../validators/schemas.js';
import { recommendCrops } from '../services/cropAdvisorService.js';

export async function getCatalog(req, res, next) {
  try {
    const { season } = req.query;
    const filter = season ? { seasons: season } : {};
    const crops = await CropCatalog.find(filter).sort({ name: 1 }).lean();
    res.json({
      crops,
      dataNotice: 'Reference agronomic dataset (ICAR / State Agri baselines, demo reference estimates).',
    });
  } catch (err) {
    next(err);
  }
}

export async function recommend(req, res, next) {
  try {
    const input = cropRecommendSchema.parse(req.body);
    let mergedInput = { ...input };

    if (input.plotId) {
      const plot = await Plot.findById(input.plotId);
      if (!plot) throw new AppError('Selected plot not found.', 404);
      if (plot.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        throw new AppError('You cannot use another farmer’s private plot.', 403);
      }

      const plotAcres = plot.unit === 'hectares' ? +(plot.area * 2.471).toFixed(2) : plot.area;
      mergedInput = {
        ...mergedInput,
        region: mergedInput.region || plot.region,
        soilType: mergedInput.soilType || plot.soilType,
        pH: mergedInput.pH ?? plot.pH,
        N: mergedInput.N ?? plot.N,
        P: mergedInput.P ?? plot.P,
        K: mergedInput.K ?? plot.K,
        water: mergedInput.water || plot.water,
        plotSizeAcres: mergedInput.plotSizeAcres || plotAcres,
      };
    }

    const catalog = await CropCatalog.find().lean();
    const result = recommendCrops(catalog, mergedInput);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
