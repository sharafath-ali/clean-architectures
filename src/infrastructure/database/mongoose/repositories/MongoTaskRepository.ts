import mongoose from 'mongoose';
import { Task } from '../../../../domain/entities/Task.js';
import { TaskFilter, TaskRepository } from '../../../../domain/repositories/TaskRepository.js';
import { TaskDocument, TaskModel } from '../models/TaskModel.js';

/**
 * MongoDB Adapter (Infrastructure Layer).
 *
 * Clean Architecture note:
 * - Implements the Domain's `TaskRepository` interface using Mongoose.
 * - Translates between Mongoose documents (`TaskDocument`) and Domain
 *   entities (`Task`) via `toDomain()` and `task.toObject()`.
 * - Handles MongoDB-specific details (like `ObjectId` validation) so they
 *   never leak into Use Cases or Controllers.
 */
export class MongoTaskRepository implements TaskRepository {
  nextId(): string {
    return new mongoose.Types.ObjectId().toHexString();
  }

  async save(task: Task): Promise<void> {
    const data = task.toObject();
    // Upsert allows a single `save()` method to handle both create and update.
    await TaskModel.updateOne(
      { _id: new mongoose.Types.ObjectId(data.id) },
      {
        $set: {
          title: data.title,
          description: data.description,
          status: data.status,
          priority: data.priority,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        },
      },
      { upsert: true },
    );
  }

  async findById(id: string): Promise<Task | null> {
    // Guard against invalid Mongo ObjectIds so Mongoose doesn't throw a CastError;
    // returning `null` lets the Use Case raise a clean domain `NotFoundError`.
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }

    const doc = await TaskModel.findById(id).lean<TaskDocument>().exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findAll(filter?: TaskFilter): Promise<Task[]> {
    const query: Record<string, unknown> = {};
    if (filter?.status) {
      query.status = filter.status;
    }

    const docs = await TaskModel.find(query)
      .sort({ createdAt: -1 })
      .lean<TaskDocument[]>()
      .exec();

    return docs.map((doc) => this.toDomain(doc));
  }

  async deleteById(id: string): Promise<boolean> {
    if (!mongoose.isValidObjectId(id)) {
      return false;
    }

    const result = await TaskModel.deleteOne({ _id: id }).exec();
    return result.deletedCount > 0;
  }

  /**
   * Maps a raw MongoDB document back into a Domain `Task` entity.
   */
  private toDomain(doc: TaskDocument): Task {
    return Task.reconstitute({
      id: doc._id.toHexString(),
      title: doc.title,
      description: doc.description,
      status: doc.status,
      priority: doc.priority,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }
}
