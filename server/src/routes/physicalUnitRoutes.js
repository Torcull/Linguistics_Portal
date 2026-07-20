import { Router } from 'express';
import * as c from '../controllers/physicalUnitController.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', requireRole('admin'), c.create);
router.put('/:id', requireRole('admin'), c.update);
router.delete('/:id', requireRole('admin'), c.remove);
router.post('/:id/location-log', requireRole('admin'), c.addLocationLogEntry);

export default router;
