import { Router } from 'express';
import { TaskController } from '../controllers/TaskController.js';

export function createTaskRouter(controller: TaskController): Router {
  const router = Router();

  router.post('/', controller.create);
  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.patch('/:id', controller.update);
  router.delete('/:id', controller.delete);

  return router;
}
