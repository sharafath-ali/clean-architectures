import { randomUUID } from 'node:crypto';
import { Task } from '../../../domain/entities/Task.js';
import { TaskFilter, TaskRepository } from '../../../domain/repositories/TaskRepository.js';

/**
 * In-Memory Adapter (Infrastructure Layer).
 *
 * Clean Architecture note:
 * Demonstrates Dependency Inversion in practice: Use Cases work identically
 * whether backed by MongoDB (`MongoTaskRepository`) or an in-memory `Map`,
 * making unit tests fast and database-free.
 */
export class InMemoryTaskRepository implements TaskRepository {
  private readonly store = new Map<string, Task>();

  nextId(): string {
    return randomUUID();
  }

  async save(task: Task): Promise<void> {
    // Store a reconstituted copy so caller mutations don't silently alter stored state.
    this.store.set(task.id, Task.reconstitute(task.toObject()));
  }

  async findById(id: string): Promise<Task | null> {
    const task = this.store.get(id);
    return task ? Task.reconstitute(task.toObject()) : null;
  }

  async findAll(filter?: TaskFilter): Promise<Task[]> {
    const tasks = Array.from(this.store.values());
    const filtered = filter?.status
      ? tasks.filter((t) => t.status === filter.status)
      : tasks;

    return filtered
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((t) => Task.reconstitute(t.toObject()));
  }

  async deleteById(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}
