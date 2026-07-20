import { Router } from 'express';
import { crudFactory } from '../controllers/crudFactory.js';
import { requireRole } from '../middleware/auth.js';

// Public read, admin write — used for Archive, Estate, Collection, Language.
export function simpleCrudRoutes(Model) {
  const router = Router();
  const c = crudFactory(Model);

  router.get('/', c.list);
  router.get('/:id', c.get);
  router.post('/', requireRole('admin'), c.create);
  router.put('/:id', requireRole('admin'), c.update);
  router.delete('/:id', requireRole('admin'), c.remove);

  return router;
}
