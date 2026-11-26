import { Router } from 'express';
import { getCatalog, recommend } from '../controllers/cropController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/catalog', getCatalog);
router.post('/recommend', requireAuth, recommend);

export default router;
