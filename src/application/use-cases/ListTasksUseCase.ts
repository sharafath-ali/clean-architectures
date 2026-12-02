import { TaskRepository } from '../../domain/repositories/TaskRepository.js';
import { ListTasksInput, TaskOutput, toTaskOutput } from '../dtos/TaskDto.js';

export class ListTasksUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: ListTasksInput = {}): Promise<TaskOutput[]> {
    const tasks = await this.taskRepository.findAll({ status: input.status });
    return tasks.map(toTaskOutput);
  }
}
