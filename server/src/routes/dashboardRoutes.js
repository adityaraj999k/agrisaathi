import { Router } from 'express';
import { farmReport, summary } from '../controllers/dashboardController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/summary', summary);
router.get('/report', farmReport);

export default router;
