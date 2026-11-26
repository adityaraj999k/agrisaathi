import { Router } from 'express';
import { deletePlan, getPlan, listPlans, optimize, savePlan } from '../controllers/planController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.post('/optimize', optimize);
router.get('/', listPlans);
router.post('/', requireRole('farmer', 'admin'), savePlan);
router.get('/:id', getPlan);
router.delete('/:id', deletePlan);

export default router;
