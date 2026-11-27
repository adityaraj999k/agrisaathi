import { ProduceListing } from '../models/ProduceListing.js';
import { AppError } from '../middleware/errorHandler.js';
import { listingSchema } from '../validators/schemas.js';

export async function listProduce(req, res, next) {
  try {
    const { crop, region, maxPrice, minQty, status = 'active', sort = 'newest', mine } = req.query;
    const filter = {};

    if (mine === 'true' && req.user) {
      filter.sellerId = req.user._id;
    } else if (status !== 'all') {
      filter.status = status;
    }

    if (crop) filter.crop = new RegExp(crop.trim(), 'i');
    if (region) filter.region = new RegExp(region.trim(), 'i');
    if (maxPrice) filter.price = { $lte: Number(maxPrice) };
    if (minQty) filter.quantityRemaining = { $gte: Number(minQty) };

    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      availability: { availabilityDate: 1 },
    };

    const listings = await ProduceListing.find(filter)
      .populate('sellerId', 'name region villageOrDistrict shareExactLocation')
      .sort(sortMap[sort] || sortMap.newest);

    res.json({ listings });
  } catch (err) {
    next(err);
  }
}

export async function createListing(req, res, next) {
  try {
    const data = listingSchema.parse(req.body);
    const images = (req.files || []).map((f) => `/api/uploads/${f.filename}`);
    const listing = await ProduceListing.create({
      ...data,
      availabilityDate: new Date(data.availabilityDate),
      quantityRemaining: data.quantity,
      sellerId: req.user._id,
      images,
    });
    res.status(201).json({ listing });
  } catch (err) {
    next(err);
  }
}

export async function getListing(req, res, next) {
  try {
    const listing = await ProduceListing.findById(req.params.id).populate(
      'sellerId',
      'name region villageOrDistrict shareExactLocation'
    );
    if (!listing) throw new AppError('Listing not found.', 404);
    res.json({ listing });
  } catch (err) {
    next(err);
  }
}

export async function updateListing(req, res, next) {
  try {
    const listing = await ProduceListing.findById(req.params.id);
    if (!listing) throw new AppError('Listing not found.', 404);

    const isOwner = listing.sellerId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      throw new AppError('You do not have permission to edit this listing.', 403);
    }

    const updates = listingSchema.partial().parse(req.body);
    if (updates.availabilityDate) updates.availabilityDate = new Date(updates.availabilityDate);
    if (updates.quantity !== undefined && updates.quantity < listing.quantityRemaining) {
      listing.quantityRemaining = updates.quantity;
    }
    Object.assign(listing, updates);
    await listing.save();
    res.json({ listing });
  } catch (err) {
    next(err);
  }
}

export async function deleteListing(req, res, next) {
  try {
    const listing = await ProduceListing.findById(req.params.id);
    if (!listing) throw new AppError('Listing not found.', 404);
    const isOwner = listing.sellerId.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      throw new AppError('Access denied.', 403);
    }
    await listing.deleteOne();
    res.json({ message: 'Listing deleted.' });
  } catch (err) {
    next(err);
  }
}
