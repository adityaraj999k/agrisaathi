import { Router } from 'express';
import { createEquipment, deleteEquipment, listEquipment, updateEquipment } from '../controllers/equipmentController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
router.get('/', listEquipment);
router.post('/', requireAuth, requireRole('equipment_owner', 'admin'), uploadImage.array('images', 3), createEquipment);
router.put('/:id', requireAuth, requireRole('equipment_owner', 'admin'), updateEquipment);
router.delete('/:id', requireAuth, requireRole('equipment_owner', 'admin'), deleteEquipment);

export default router;
