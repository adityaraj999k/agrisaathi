import { Router } from 'express';
import { getAdminOverview, moderateListing, toggleUserStatus } from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));
router.get('/overview', getAdminOverview);
router.patch('/listings/:id/moderate', moderateListing);
router.patch('/users/:id/toggle', toggleUserStatus);

export default router;
