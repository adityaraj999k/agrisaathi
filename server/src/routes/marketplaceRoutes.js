import { Router } from 'express';
import { createListing, deleteListing, getListing, listProduce, updateListing } from '../controllers/marketplaceController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
router.get('/', listProduce);
router.get('/:id', getListing);
router.post('/', requireAuth, requireRole('farmer', 'admin'), uploadImage.array('images', 3), createListing);
router.put('/:id', requireAuth, requireRole('farmer', 'admin'), updateListing);
router.delete('/:id', requireAuth, requireRole('farmer', 'admin'), deleteListing);

export default router;
