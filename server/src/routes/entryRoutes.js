import { Router } from 'express';
import * as c from '../controllers/entryController.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', requireRole('admin'), c.create);
router.put('/:id', requireRole('admin'), c.update);
router.delete('/:id', requireRole('admin'), c.remove);

export default router;
