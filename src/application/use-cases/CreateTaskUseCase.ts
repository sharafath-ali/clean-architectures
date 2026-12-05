import { Task } from '../../domain/entities/Task.js';
import { TaskRepository } from '../../domain/repositories/TaskRepository.js';
import { CreateTaskInput, TaskOutput, toTaskOutput } from '../dtos/TaskDto.js';

/**
 * Use Case: Create a new Task (Application Layer).
 *
 * Clean Architecture note:
 * - Each Use Case represents one user action / application workflow.
 * - It depends ONLY on Domain entities (`Task`) and Repository interfaces (`TaskRepository`).
 * - It has no idea whether it was invoked by an Express HTTP controller, a CLI,
 *   or an automated test.
 */
export class CreateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: CreateTaskInput): Promise<TaskOutput> {
    const task = Task.create({
      id: this.taskRepository.nextId(),
      title: input.title,
      description: input.description,
      priority: input.priority,
    });

    await this.taskRepository.save(task);
    return toTaskOutput(task);
  }
}
