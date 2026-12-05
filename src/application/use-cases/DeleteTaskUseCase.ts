import { NotFoundError } from '../../domain/errors/DomainError.js';
import { TaskRepository } from '../../domain/repositories/TaskRepository.js';

/**
 * Use Case: Delete a Task by ID (Application Layer).
 */
export class DeleteTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(id: string): Promise<void> {
    const deleted = await this.taskRepository.deleteById(id);
    if (!deleted) {
      throw new NotFoundError(`Task with id "${id}" was not found.`);
    }
  }
}
