import { Router } from 'express';
import { createOrder, listOrders, updateOrderStatus } from '../controllers/orderController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/', listOrders);
router.post('/', createOrder);
router.patch('/:id/status', updateOrderStatus);

export default router;
