import { Task, TaskStatus } from '../entities/Task.js';

export interface TaskFilter {
  status?: TaskStatus;
}

/**
 * Repository Port (Interface) in the Domain Layer.
 *
 * Clean Architecture note (Dependency Inversion Principle):
 * - Defined in the Domain layer so Application Use Cases can depend on this
 *   abstraction instead of a concrete database driver (like Mongoose).
 * - Outer layers (Infrastructure) implement this interface (`MongoTaskRepository`,
 *   `InMemoryTaskRepository`).
 * - Notice all parameters and return types use Domain `Task` entities, never
 *   Mongoose documents or database-specific types.
 */
export interface TaskRepository {
  /** Generates a new unique identifier compatible with the underlying storage. */
  nextId(): string;
  save(task: Task): Promise<void>;
  findById(id: string): Promise<Task | null>;
  findAll(filter?: TaskFilter): Promise<Task[]>;
  deleteById(id: string): Promise<boolean>;
}
