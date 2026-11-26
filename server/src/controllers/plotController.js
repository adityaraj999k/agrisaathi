import { Plot } from '../models/Plot.js';
import { AppError } from '../middleware/errorHandler.js';
import { plotSchema } from '../validators/schemas.js';

export async function listPlots(req, res, next) {
  try {
    const includeArchived = req.query.archived === 'true';
    const filter = { ownerId: req.user._id };
    if (!includeArchived) filter.archived = false;
    const plots = await Plot.find(filter).sort({ createdAt: -1 });
    res.json({ plots });
  } catch (err) {
    next(err);
  }
}

export async function createPlot(req, res, next) {
  try {
    const data = plotSchema.parse(req.body);
    const plot = await Plot.create({ ...data, ownerId: req.user._id });
    res.status(201).json({ plot });
  } catch (err) {
    next(err);
  }
}

export async function getPlot(req, res, next) {
  try {
    const plot = await Plot.findById(req.params.id);
    if (!plot) throw new AppError('Plot not found.', 404);
    if (plot.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('You do not have access to this plot.', 403);
    }
    res.json({ plot });
  } catch (err) {
    next(err);
  }
}

export async function updatePlot(req, res, next) {
  try {
    const plot = await Plot.findById(req.params.id);
    if (!plot) throw new AppError('Plot not found.', 404);
    if (plot.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('You do not own this plot.', 403);
    }

    const updates = plotSchema.partial().extend({ archived: plotSchema.shape.name.optional() }).safeParse(req.body);
    const parsed = plotSchema.partial().parse(req.body);
    if (typeof req.body.archived === 'boolean') {
      parsed.archived = req.body.archived;
    }
    Object.assign(plot, parsed);
    await plot.save();
    res.json({ plot });
  } catch (err) {
    next(err);
  }
}

export async function deletePlot(req, res, next) {
  try {
    const plot = await Plot.findById(req.params.id);
    if (!plot) throw new AppError('Plot not found.', 404);
    if (plot.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('You do not own this plot.', 403);
    }
    await plot.deleteOne();
    res.json({ message: 'Plot deleted successfully.' });
  } catch (err) {
    next(err);
  }
}
