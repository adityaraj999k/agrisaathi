import { User } from '../models/User.js';
import { ProduceListing } from '../models/ProduceListing.js';
import { Equipment } from '../models/Equipment.js';
import { CropCatalog } from '../models/CropCatalog.js';
import { Order } from '../models/Order.js';
import { RentalBooking } from '../models/RentalBooking.js';
import { AppError } from '../middleware/errorHandler.js';

export async function getAdminOverview(_req, res, next) {
  try {
    const [users, listings, equipment, crops, ordersCount, rentalsCount] = await Promise.all([
      User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(100),
      ProduceListing.find().populate('sellerId', 'name email').sort({ createdAt: -1 }).limit(100),
      Equipment.find().populate('ownerId', 'name email').sort({ createdAt: -1 }).limit(100),
      CropCatalog.find().sort({ name: 1 }),
      Order.countDocuments(),
      RentalBooking.countDocuments(),
    ]);

    res.json({
      stats: {
        users: users.length,
        listings: listings.length,
        equipment: equipment.length,
        crops: crops.length,
        orders: ordersCount,
        rentals: rentalsCount,
      },
      users,
      listings,
      equipment,
      crops,
    });
  } catch (err) {
    next(err);
  }
}

export async function moderateListing(req, res, next) {
  try {
    const { status, moderationNote = '' } = req.body;
    if (!['active', 'paused', 'removed'].includes(status)) {
      throw new AppError('Invalid moderation status.', 400);
    }
    const listing = await ProduceListing.findByIdAndUpdate(
      req.params.id,
      { status, moderationNote },
      { new: true }
    );
    if (!listing) throw new AppError('Listing not found.', 404);
    res.json({ listing });
  } catch (err) {
    next(err);
  }
}

export async function toggleUserStatus(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError('User not found.', 404);
    if (user._id.toString() === req.user._id.toString()) {
      throw new AppError('Cannot deactivate your own admin account.', 400);
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ user: { id: user._id, name: user.name, isActive: user.isActive, role: user.role } });
  } catch (err) {
    next(err);
  }
}
