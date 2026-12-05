import { CreateTaskUseCase } from '../application/use-cases/CreateTaskUseCase.js';
import { DeleteTaskUseCase } from '../application/use-cases/DeleteTaskUseCase.js';
import { GetTaskByIdUseCase } from '../application/use-cases/GetTaskByIdUseCase.js';
import { ListTasksUseCase } from '../application/use-cases/ListTasksUseCase.js';
import { UpdateTaskUseCase } from '../application/use-cases/UpdateTaskUseCase.js';
import { TaskRepository } from '../domain/repositories/TaskRepository.js';
import { InMemoryTaskRepository } from '../infrastructure/database/in-memory/InMemoryTaskRepository.js';
import { MongoTaskRepository } from '../infrastructure/database/mongoose/repositories/MongoTaskRepository.js';
import { TaskController } from '../presentation/http/controllers/TaskController.js';

export type StorageDriver = 'mongo' | 'memory';

/**
 * Composition Root / Manual Dependency Injection Container (Main Layer).
 *
 * Clean Architecture note:
 * This is the ONLY place where concrete implementations are wired together
 * from the outside in:
 *   Concrete Repository -> Use Cases -> HTTP Controller
 *
 * All inner layers only depend on abstractions (`TaskRepository`), so swapping
 * `'mongo'` for `'memory'` happens here without modifying any other layer.
 */
export function buildContainer(driver: StorageDriver): {
  taskRepository: TaskRepository;
  taskController: TaskController;
} {
  const taskRepository: TaskRepository =
    driver === 'memory' ? new InMemoryTaskRepository() : new MongoTaskRepository();

  const taskController = new TaskController({
    createTask: new CreateTaskUseCase(taskRepository),
    getTaskById: new GetTaskByIdUseCase(taskRepository),
    listTasks: new ListTasksUseCase(taskRepository),
    updateTask: new UpdateTaskUseCase(taskRepository),
    deleteTask: new DeleteTaskUseCase(taskRepository),
  });

  return { taskRepository, taskController };
}
