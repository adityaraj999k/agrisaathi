import { Review } from '../models/Review.js';
import { Order } from '../models/Order.js';
import { RentalBooking } from '../models/RentalBooking.js';
import { AppError } from '../middleware/errorHandler.js';
import { reviewSchema } from '../validators/schemas.js';

export async function createReview(req, res, next) {
  try {
    const data = reviewSchema.parse(req.body);

    let targetId = null;
    if (data.targetType === 'order') {
      const order = await Order.findById(data.transactionRef);
      if (!order) throw new AppError('Order not found.', 404);
      if (order.status !== 'completed') {
        throw new AppError('Reviews can only be submitted after an order is completed.', 400);
      }
      const isParty =
        order.buyerId.toString() === req.user._id.toString() ||
        order.sellerId.toString() === req.user._id.toString();
      if (!isParty) throw new AppError('You are not part of this transaction.', 403);
      targetId = order.buyerId.toString() === req.user._id.toString() ? order.sellerId : order.buyerId;
    } else {
      const booking = await RentalBooking.findById(data.transactionRef);
      if (!booking) throw new AppError('Booking not found.', 404);
      if (booking.status !== 'completed') {
        throw new AppError('Reviews can only be submitted after a rental is completed.', 400);
      }
      const isParty =
        booking.farmerId.toString() === req.user._id.toString() ||
        booking.ownerId.toString() === req.user._id.toString();
      if (!isParty) throw new AppError('You are not part of this rental.', 403);
      targetId = booking.farmerId.toString() === req.user._id.toString() ? booking.ownerId : booking.farmerId;
    }

    const review = await Review.create({
      reviewerId: req.user._id,
      targetId,
      targetType: data.targetType,
      transactionRef: data.transactionRef,
      rating: data.rating,
      comment: data.comment,
    });

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
}

export async function listReviews(req, res, next) {
  try {
    const filter = req.query.targetId ? { targetId: req.query.targetId } : {};
    const reviews = await Review.find(filter)
      .populate('reviewerId', 'name role')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
}
