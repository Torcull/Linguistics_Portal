import { Router } from 'express';
import { crudFactory } from '../controllers/crudFactory.js';
import { importCsv } from '../controllers/languageImportController.js';
import Language from '../models/Language.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();
const c = crudFactory(Language);

router.get('/', c.list);
router.get('/:id', c.get);
router.post('/', requireRole('admin'), c.create);
router.post('/import', requireRole('admin'), importCsv);
router.put('/:id', requireRole('admin'), c.update);
router.delete('/:id', requireRole('admin'), c.remove);

export default router;
