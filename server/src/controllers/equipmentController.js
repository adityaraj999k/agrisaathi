import { Equipment } from '../models/Equipment.js';
import { AppError } from '../middleware/errorHandler.js';
import { equipmentSchema } from '../validators/schemas.js';

export async function listEquipment(req, res, next) {
  try {
    const { category, location, maxDailyRate, mine, status = 'available' } = req.query;
    const filter = {};
    if (mine === 'true' && req.user) {
      filter.ownerId = req.user._id;
    } else if (status !== 'all') {
      filter.status = status;
    }
    if (category) filter.category = category;
    if (location) filter.location = new RegExp(location.trim(), 'i');
    if (maxDailyRate) filter.dailyRate = { $lte: Number(maxDailyRate) };

    const equipment = await Equipment.find(filter)
      .populate('ownerId', 'name region villageOrDistrict')
      .sort({ createdAt: -1 });
    res.json({ equipment });
  } catch (err) {
    next(err);
  }
}

export async function createEquipment(req, res, next) {
  try {
    const data = equipmentSchema.parse(req.body);
    const images = (req.files || []).map((f) => `/api/uploads/${f.filename}`);
    const item = await Equipment.create({
      ...data,
      ownerId: req.user._id,
      images,
    });
    res.status(201).json({ equipment: item });
  } catch (err) {
    next(err);
  }
}

export async function updateEquipment(req, res, next) {
  try {
    const item = await Equipment.findById(req.params.id);
    if (!item) throw new AppError('Equipment not found.', 404);
    if (item.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('You do not own this equipment listing.', 403);
    }
    const updates = equipmentSchema.partial().parse(req.body);
    Object.assign(item, updates);
    await item.save();
    res.json({ equipment: item });
  } catch (err) {
    next(err);
  }
}

export async function deleteEquipment(req, res, next) {
  try {
    const item = await Equipment.findById(req.params.id);
    if (!item) throw new AppError('Equipment not found.', 404);
    if (item.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('Access denied.', 403);
    }
    await item.deleteOne();
    res.json({ message: 'Equipment removed.' });
  } catch (err) {
    next(err);
  }
}
