import { Task } from '../../domain/entities/Task.js';
import { TaskRepository } from '../../domain/repositories/TaskRepository.js';
import { CreateTaskInput, TaskOutput, toTaskOutput } from '../dtos/TaskDto.js';

/**
 * Use Case: Create a new Task.
 * Depends only on Domain entities and Repository interfaces.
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
