import mongoose from 'mongoose';
import { Task } from '../../../../domain/entities/Task.js';
import { TaskFilter, TaskRepository } from '../../../../domain/repositories/TaskRepository.js';
import { TaskDocument, TaskModel } from '../models/TaskModel.js';

/**
 * MongoDB Adapter (Infrastructure Layer).
 * Implements the Domain's TaskRepository interface using Mongoose.
 * Responsible for mapping between Mongoose documents and Domain Task entities.
 */
export class MongoTaskRepository implements TaskRepository {
  nextId(): string {
    return new mongoose.Types.ObjectId().toHexString();
  }

  async save(task: Task): Promise<void> {
    const data = task.toObject();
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
