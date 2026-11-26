import { Router } from 'express';
import { createBooking, listBookings, updateBookingStatus } from '../controllers/rentalController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/', listBookings);
router.post('/', createBooking);
router.patch('/:id/status', updateBookingStatus);

export default router;
