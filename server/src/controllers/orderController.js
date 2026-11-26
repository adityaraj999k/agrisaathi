import { Order } from '../models/Order.js';
import { ProduceListing } from '../models/ProduceListing.js';
import { AppError } from '../middleware/errorHandler.js';
import { orderSchema, orderStatusSchema } from '../validators/schemas.js';

export async function createOrder(req, res, next) {
  try {
    const data = orderSchema.parse(req.body);
    const listing = await ProduceListing.findById(data.listingId);
    if (!listing || listing.status !== 'active') {
      throw new AppError('Produce listing is unavailable.', 404);
    }
    if (listing.sellerId.toString() === req.user._id.toString()) {
      throw new AppError('You cannot place an order on your own listing.', 400);
    }
    if (data.quantity > listing.quantityRemaining) {
      throw new AppError(`Requested quantity exceeds remaining available stock (${listing.quantityRemaining} ${listing.unit}).`, 400);
    }

    const order = await Order.create({
      buyerId: req.user._id,
      sellerId: listing.sellerId,
      listingId: listing._id,
      quantity: data.quantity,
      offeredPricePerUnit: data.offeredPricePerUnit || listing.price,
      message: data.message,
      status: 'requested',
      timeline: [{ status: 'requested', note: data.message || 'Order enquiry created', actorId: req.user._id }],
    });

    const populated = await order.populate([
      { path: 'listingId', select: 'crop unit price region' },
      { path: 'buyerId', select: 'name region' },
      { path: 'sellerId', select: 'name region' },
    ]);

    res.status(201).json({ order: populated });
  } catch (err) {
    next(err);
  }
}

export async function listOrders(req, res, next) {
  try {
    const filter =
      req.user.role === 'admin'
        ? {}
        : { $or: [{ buyerId: req.user._id }, { sellerId: req.user._id }] };

    const orders = await Order.find(filter)
      .populate('listingId', 'crop unit price region status')
      .populate('buyerId', 'name region role')
      .populate('sellerId', 'name region role')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { status, note } = orderStatusSchema.parse(req.body);
    const order = await Order.findById(req.params.id);
    if (!order) throw new AppError('Order not found.', 404);

    const isBuyer = order.buyerId.toString() === req.user._id.toString();
    const isSeller = order.sellerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isBuyer && !isSeller && !isAdmin) {
      throw new AppError('Access denied to this order.', 403);
    }

    // Role/actor state transition guards
    if ((status === 'accepted' || status === 'rejected') && !isSeller && !isAdmin) {
      throw new AppError('Only the seller can accept or reject an enquiry/order.', 403);
    }
    if (status === 'cancelled' && !isBuyer && !isSeller && !isAdmin) {
      throw new AppError('Not authorized to cancel.', 403);
    }
    if (['rejected', 'cancelled', 'completed'].includes(order.status)) {
      throw new AppError(`Cannot transition an order that is already ${order.status}.`, 400);
    }
    if (status === 'completed' && order.status !== 'accepted') {
      throw new AppError('Order must be accepted before marking completed.', 400);
    }

    const listing = await ProduceListing.findById(order.listingId);
    if (status === 'accepted' && listing) {
      if (order.quantity > listing.quantityRemaining) {
        throw new AppError('Insufficient remaining listing quantity to accept this order.', 400);
      }
      listing.quantityRemaining = +(listing.quantityRemaining - order.quantity).toFixed(2);
      if (listing.quantityRemaining <= 0) {
        listing.quantityRemaining = 0;
        listing.status = 'sold';
      }
      await listing.save();
    } else if (status === 'cancelled' && order.status === 'accepted' && listing) {
      listing.quantityRemaining = +(listing.quantityRemaining + order.quantity).toFixed(2);
      if (listing.status === 'sold' && listing.quantityRemaining > 0) {
        listing.status = 'active';
      }
      await listing.save();
    }

    order.status = status;
    order.timeline.push({ status, note: note || `Order ${status}`, actorId: req.user._id });
    await order.save();

    res.json({ order });
  } catch (err) {
    next(err);
  }
}
