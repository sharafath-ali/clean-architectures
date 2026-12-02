import express, { Express } from 'express';
import { TaskController } from './controllers/TaskController.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { createTaskRouter } from './routes/taskRoutes.js';

export function createApp(taskController: TaskController): Express {
  const app = express();

  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/tasks', createTaskRouter(taskController));

  app.use(errorHandler);

  return app;
}
