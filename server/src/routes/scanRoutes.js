import { Router } from 'express';
import * as c from '../controllers/scanController.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', c.list);
router.post('/', requireRole('admin'), c.create);
router.put('/:id', requireRole('admin'), c.update);
router.delete('/:id', requireRole('admin'), c.remove);

export default router;
