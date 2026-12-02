import { NotFoundError } from '../../domain/errors/DomainError.js';
import { TaskRepository } from '../../domain/repositories/TaskRepository.js';
import { TaskOutput, toTaskOutput } from '../dtos/TaskDto.js';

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
