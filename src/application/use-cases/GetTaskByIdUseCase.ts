import { NotFoundError } from '../../domain/errors/DomainError.js';
import { TaskRepository } from '../../domain/repositories/TaskRepository.js';
import { TaskOutput, toTaskOutput } from '../dtos/TaskDto.js';

/**
 * Use Case: Fetch a single Task by its ID (Application Layer).
 * Throws a domain `NotFoundError` when missing; the Presentation layer
 * decides how to map that to HTTP 404.
 */
export class GetTaskByIdUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(id: string): Promise<TaskOutput> {
    const task = await this.taskRepository.findById(id);
    if (!task) {
      throw new NotFoundError(`Task with id "${id}" was not found.`);
    }
    return toTaskOutput(task);
  }
}
