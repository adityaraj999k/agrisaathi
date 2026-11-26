import { SoilRecord } from '../models/SoilRecord.js';
import { Plot } from '../models/Plot.js';
import { AppError } from '../middleware/errorHandler.js';
import { soilAdviceSchema } from '../validators/schemas.js';
import { generateSoilAdvice } from '../services/soilAdvisorService.js';

export async function getAdvice(req, res, next) {
  try {
    const data = soilAdviceSchema.parse(req.body);

    if (data.plotId) {
      const plot = await Plot.findById(data.plotId);
      if (!plot) throw new AppError('Plot not found.', 404);
      if (plot.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        throw new AppError('You do not own this plot.', 403);
      }
    }

    const advisorOutput = generateSoilAdvice(data);

    let savedRecord = null;
    if (data.saveRecord) {
      savedRecord = await SoilRecord.create({
        ownerId: req.user._id,
        plotId: data.plotId || null,
        crop: data.crop,
        soilType: data.soilType,
        testDate: data.testDate ? new Date(data.testDate) : new Date(),
        units: data.units,
        readings: { pH: data.pH, N: data.N, P: data.P, K: data.K },
        advisorOutput,
      });
    }

    res.status(data.saveRecord ? 201 : 200).json({
      advisorOutput,
      record: savedRecord,
    });
  } catch (err) {
    next(err);
  }
}

export async function listRecords(req, res, next) {
  try {
    const filter = { ownerId: req.user._id };
    if (req.query.plotId) filter.plotId = req.query.plotId;
    const records = await SoilRecord.find(filter)
      .populate('plotId', 'name region')
      .sort({ testDate: -1 });
    res.json({ records });
  } catch (err) {
    next(err);
  }
}

export async function deleteRecord(req, res, next) {
  try {
    const record = await SoilRecord.findById(req.params.id);
    if (!record) throw new AppError('Soil record not found.', 404);
    if (record.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('Access denied.', 403);
    }
    await record.deleteOne();
    res.json({ message: 'Soil record deleted.' });
  } catch (err) {
    next(err);
  }
}
