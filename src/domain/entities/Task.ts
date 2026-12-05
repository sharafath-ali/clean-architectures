import { ValidationError } from '../errors/DomainError.js';

export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskProps {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskProps {
  id: string;
  title: string;
  description?: string;
  priority?: TaskPriority;
}

const VALID_STATUSES: readonly TaskStatus[] = ['pending', 'in_progress', 'completed'];
const VALID_PRIORITIES: readonly TaskPriority[] = ['low', 'medium', 'high'];

/**
 * Task Entity (Domain Layer).
 *
 * Clean Architecture note:
 * - Encapsulates core business rules & invariants (e.g., title length, valid status).
 * - Pure TypeScript with ZERO imports from Express, Mongoose, or any framework.
 * - Uses a private constructor + static factory methods (`create` and `reconstitute`)
 *   so it is impossible to construct an invalid Task in memory.
 */
export class Task {
  private constructor(private readonly props: TaskProps) {}

  /**
   * Factory method for creating a brand-new Task.
   * Enforces creation invariants and sets initial defaults (`status = 'pending'`).
   */
  static create(input: CreateTaskProps): Task {
    const title = Task.validateTitle(input.title);
    const priority = Task.validatePriority(input.priority ?? 'medium');
    const now = new Date();

    return new Task({
      id: input.id,
      title,
      description: (input.description ?? '').trim(),
      status: 'pending',
      priority,
      createdAt: now,
      updatedAt: now,
    });
  }

  /**
   * Reconstitutes an existing Task loaded from persistence (e.g., MongoDB).
   * Unlike `create()`, this preserves stored timestamps and status without
   * re-applying creation defaults.
   */
  static reconstitute(props: TaskProps): Task {
    return new Task({ ...props });
  }

  private static validateTitle(rawTitle: string): string {
    const trimmed = rawTitle.trim();
    if (trimmed.length < 3 || trimmed.length > 120) {
      throw new ValidationError('Task title must be between 3 and 120 characters.');
    }
    return trimmed;
  }

  private static validatePriority(priority: TaskPriority): TaskPriority {
    if (!VALID_PRIORITIES.includes(priority)) {
      throw new ValidationError(
        `Invalid priority "${priority}". Must be one of: ${VALID_PRIORITIES.join(', ')}.`,
      );
    }
    return priority;
  }

  private static validateStatus(status: TaskStatus): TaskStatus {
    if (!VALID_STATUSES.includes(status)) {
      throw new ValidationError(
        `Invalid status "${status}". Must be one of: ${VALID_STATUSES.join(', ')}.`,
      );
    }
    return status;
  }

  /**
   * Mutates allowed fields while enforcing all domain invariants
   * and refreshing `updatedAt`.
   */
  updateDetails(changes: {
    title?: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
  }): void {
    if (changes.title !== undefined) {
      this.props.title = Task.validateTitle(changes.title);
    }
    if (changes.description !== undefined) {
      this.props.description = changes.description.trim();
    }
    if (changes.status !== undefined) {
      this.props.status = Task.validateStatus(changes.status);
    }
    if (changes.priority !== undefined) {
      this.props.priority = Task.validatePriority(changes.priority);
    }
    this.props.updatedAt = new Date();
  }

  get id(): string {
    return this.props.id;
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string {
    return this.props.description;
  }

  get status(): TaskStatus {
    return this.props.status;
  }

  get priority(): TaskPriority {
    return this.props.priority;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  /**
   * Returns a shallow copy of internal state so external layers (like
   * Repositories or DTO mappers) can read fields without mutating the entity directly.
   */
  toObject(): TaskProps {
    return { ...this.props };
  }
}
