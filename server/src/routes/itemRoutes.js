import { Router } from 'express';
import * as c from '../controllers/itemController.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', requireRole('admin'), c.create);
router.put('/:id', requireRole('admin'), c.update);
router.delete('/:id', requireRole('admin'), c.remove);
router.post('/:id/physical-units', requireRole('admin'), c.linkPhysicalUnit);

export default router;
