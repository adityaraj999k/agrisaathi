import { Router } from 'express';
import { createPlot, deletePlot, getPlot, listPlots, updatePlot } from '../controllers/plotController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('farmer', 'admin'));
router.get('/', listPlots);
router.post('/', createPlot);
router.get('/:id', getPlot);
router.put('/:id', updatePlot);
router.delete('/:id', deletePlot);

export default router;
