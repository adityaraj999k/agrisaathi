import { Router } from 'express';
import { checkDisease, deleteCheck, listHistory } from '../controllers/diseaseController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
router.use(requireAuth, requireRole('farmer', 'admin'));
router.post('/check', uploadImage.single('image'), checkDisease);
router.get('/history', listHistory);
router.delete('/:id', deleteCheck);

export default router;
