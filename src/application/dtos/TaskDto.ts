import { Task, TaskPriority, TaskStatus } from '../../domain/entities/Task.js';

/**
 * Data Transfer Objects (DTOs) for the Application Layer.
 *
 * Clean Architecture note:
 * DTOs define the plain data contract crossing the boundary into and out of
 * Use Cases. Returning DTOs instead of raw Domain entities prevents outer layers
 * (like Express controllers) from accidentally mutating entities or coupling to
 * internal entity methods.
 */
export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
}

export interface UpdateTaskInput {
  id: string;
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
}

export interface ListTasksInput {
  status?: TaskStatus;
}

export interface TaskOutput {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
  updatedAt: string;
}

/**
 * Maps a Domain `Task` entity into a plain serializable Output DTO.
 */
export function toTaskOutput(task: Task): TaskOutput {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}
