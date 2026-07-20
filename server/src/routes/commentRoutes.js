import { Router } from 'express';
import * as c from '../controllers/commentController.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', c.list);
router.get('/pending', requireRole('admin'), c.pending);
router.post('/', c.create);
router.patch('/:id', requireRole('admin'), c.moderate);

export default router;
