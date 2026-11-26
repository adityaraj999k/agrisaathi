import { Router } from 'express';
import { deleteRecord, getAdvice, listRecords } from '../controllers/soilController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('farmer', 'admin'));
router.post('/advice', getAdvice);
router.get('/records', listRecords);
router.delete('/records/:id', deleteRecord);

export default router;
