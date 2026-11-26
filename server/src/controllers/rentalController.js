import { Equipment } from '../models/Equipment.js';
import { RentalBooking } from '../models/RentalBooking.js';
import { AppError } from '../middleware/errorHandler.js';
import { rentalBookingSchema, rentalStatusSchema } from '../validators/schemas.js';

/**
 * Checks whether [startDate, endDate] overlaps any existing 'requested' or 'approved' booking
 * for the same equipment.
 */
export async function findConflictingBookings(equipmentId, startDate, endDate, excludeBookingId = null) {
  const filter = {
    equipmentId,
    status: { $in: ['requested', 'approved'] },
    startDate: { $lte: endDate },
    endDate: { $gte: startDate },
  };
  if (excludeBookingId) {
    filter._id = { $ne: excludeBookingId };
  }
  return RentalBooking.find(filter).lean();
}

export async function createBooking(req, res, next) {
  try {
    const data = rentalBookingSchema.parse(req.body);
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate < startDate) {
      throw new AppError('End date must be on or after start date.', 400);
    }

    const equipment = await Equipment.findById(data.equipmentId);
    if (!equipment || equipment.status !== 'available') {
      throw new AppError('Equipment is currently unavailable for booking.', 404);
    }
    if (equipment.ownerId.toString() === req.user._id.toString()) {
      throw new AppError('Owners cannot book their own machinery.', 400);
    }

    const conflicts = await findConflictingBookings(equipment._id, startDate, endDate);
    if (conflicts.length > 0) {
      throw new AppError(
        'Schedule conflict: this equipment already has a pending or approved booking overlapping those dates.',
        409,
        { conflicts: conflicts.map((c) => ({ startDate: c.startDate, endDate: c.endDate, status: c.status })) }
      );
    }

    const days = Math.max(1, Math.round((endDate - startDate) / 86400000) + 1);
    const units = data.rateType === 'hourly' ? data.estimatedUnits || 4 : days;
    const rate = data.rateType === 'hourly' ? equipment.hourlyRate : equipment.dailyRate;
    const totalEstimatedCost = Math.round(units * rate);

    const booking = await RentalBooking.create({
      farmerId: req.user._id,
      equipmentId: equipment._id,
      ownerId: equipment.ownerId,
      startDate,
      endDate,
      rateType: data.rateType,
      estimatedUnits: units,
      totalEstimatedCost,
      purpose: data.purpose,
      status: 'requested',
      timeline: [{ status: 'requested', note: data.purpose || 'Rental request submitted', actorId: req.user._id }],
    });

    const populated = await booking.populate([
      { path: 'equipmentId', select: 'title category location dailyRate hourlyRate' },
      { path: 'farmerId', select: 'name region' },
      { path: 'ownerId', select: 'name region' },
    ]);

    res.status(201).json({ booking: populated });
  } catch (err) {
    next(err);
  }
}

export async function listBookings(req, res, next) {
  try {
    const filter =
      req.user.role === 'admin'
        ? {}
        : { $or: [{ farmerId: req.user._id }, { ownerId: req.user._id }] };

    const bookings = await RentalBooking.find(filter)
      .populate('equipmentId', 'title category location dailyRate hourlyRate')
      .populate('farmerId', 'name region')
      .populate('ownerId', 'name region')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (err) {
    next(err);
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const { status, note } = rentalStatusSchema.parse(req.body);
    const booking = await RentalBooking.findById(req.params.id);
    if (!booking) throw new AppError('Rental booking not found.', 404);

    const isFarmer = booking.farmerId.toString() === req.user._id.toString();
    const isOwner = booking.ownerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isFarmer && !isOwner && !isAdmin) {
      throw new AppError('Access denied to this booking.', 403);
    }

    if ((status === 'approved' || status === 'rejected') && !isOwner && !isAdmin) {
      throw new AppError('Only the equipment owner can approve or reject bookings.', 403);
    }
    if (['rejected', 'cancelled', 'completed'].includes(booking.status)) {
      throw new AppError(`Cannot modify a booking already in ${booking.status} state.`, 400);
    }
    if (status === 'completed' && booking.status !== 'approved') {
      throw new AppError('Booking must be approved before marking completed.', 400);
    }

    if (status === 'approved') {
      const conflicts = await findConflictingBookings(
        booking.equipmentId,
        booking.startDate,
        booking.endDate,
        booking._id
      );
      const approvedConflict = conflicts.some((c) => c.status === 'approved');
      if (approvedConflict) {
        throw new AppError('Another booking has already been approved for overlapping dates.', 409);
      }
    }

    booking.status = status;
    booking.timeline.push({ status, note: note || `Booking ${status}`, actorId: req.user._id });
    await booking.save();

    res.json({ booking });
  } catch (err) {
    next(err);
  }
}
