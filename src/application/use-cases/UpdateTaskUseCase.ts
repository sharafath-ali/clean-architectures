import { NotFoundError } from '../../domain/errors/DomainError.js';
import { TaskRepository } from '../../domain/repositories/TaskRepository.js';
import { TaskOutput, UpdateTaskInput, toTaskOutput } from '../dtos/TaskDto.js';

/**
 * Use Case: Update an existing Task (Application Layer).
 * Loads the entity from the repository, delegates validation/mutation to
 * `task.updateDetails(...)`, and persists the updated entity.
 */
export class UpdateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: UpdateTaskInput): Promise<TaskOutput> {
    const task = await this.taskRepository.findById(input.id);
    if (!task) {
      throw new NotFoundError(`Task with id "${input.id}" was not found.`);
    }

    task.updateDetails({
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
    });

    await this.taskRepository.save(task);
    return toTaskOutput(task);
  }
}
