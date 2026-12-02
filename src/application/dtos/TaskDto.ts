import { Task, TaskPriority, TaskStatus } from '../../domain/entities/Task.js';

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
 * Maps a Domain Task entity into a plain serializable Output DTO.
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
