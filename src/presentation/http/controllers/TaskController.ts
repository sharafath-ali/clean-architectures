import { NextFunction, Request, Response } from 'express';
import { CreateTaskUseCase } from '../../../application/use-cases/CreateTaskUseCase.js';
import { DeleteTaskUseCase } from '../../../application/use-cases/DeleteTaskUseCase.js';
import { GetTaskByIdUseCase } from '../../../application/use-cases/GetTaskByIdUseCase.js';
import { ListTasksUseCase } from '../../../application/use-cases/ListTasksUseCase.js';
import { UpdateTaskUseCase } from '../../../application/use-cases/UpdateTaskUseCase.js';
import { TaskStatus } from '../../../domain/entities/Task.js';
import { ValidationError } from '../../../domain/errors/DomainError.js';

export interface TaskControllerDeps {
  createTask: CreateTaskUseCase;
  getTaskById: GetTaskByIdUseCase;
  listTasks: ListTasksUseCase;
  updateTask: UpdateTaskUseCase;
  deleteTask: DeleteTaskUseCase;
}

/**
 * HTTP Controller (Presentation / Interface Adapters Layer).
 *
 * Clean Architecture note:
 * - Translates HTTP requests (`req.body`, `req.params`, `req.query`) into
 *   plain Use Case inputs, and formats Use Case DTOs into HTTP responses.
 * - Contains ZERO business logic and ZERO database queries.
 * - Forwards any thrown error to Express's `next(err)` so `errorHandler`
 *   centralizes HTTP error mapping.
 */
export class TaskController {
  constructor(private readonly useCases: TaskControllerDeps) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { title, description, priority } = req.body ?? {};
      if (typeof title !== 'string') {
        throw new ValidationError('Field "title" is required and must be a string.');
      }

      const task = await this.useCases.createTask.execute({
        title,
        description,
        priority,
      });

      res.status(201).json({ data: task });
    } catch (err) {
      next(err);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const status = typeof req.query.status === 'string'
        ? (req.query.status as TaskStatus)
        : undefined;

      const tasks = await this.useCases.listTasks.execute({ status });
      res.status(200).json({ data: tasks });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const task = await this.useCases.getTaskById.execute(id);
      res.status(200).json({ data: task });
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { title, description, status, priority } = req.body ?? {};
      const task = await this.useCases.updateTask.execute({
        id,
        title,
        description,
        status,
        priority,
      });

      res.status(200).json({ data: task });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      await this.useCases.deleteTask.execute(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}
