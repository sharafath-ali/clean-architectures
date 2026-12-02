import { Task, TaskStatus } from '../entities/Task.js';

export interface TaskFilter {
  status?: TaskStatus;
}

/**
 * Repository Port (Interface) in the Domain Layer.
 * Defines *what* persistence operations the domain/application needs,
 * without specifying *how* (MongoDB, Postgres, In-Memory, etc.).
 * Infrastructure implements this interface (Dependency Inversion Principle).
 */
export interface TaskRepository {
  nextId(): string;
  save(task: Task): Promise<void>;
  findById(id: string): Promise<Task | null>;
  findAll(filter?: TaskFilter): Promise<Task[]>;
  deleteById(id: string): Promise<boolean>;
}
