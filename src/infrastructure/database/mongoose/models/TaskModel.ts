import mongoose, { Schema } from 'mongoose';
import { TaskPriority, TaskStatus } from '../../../../domain/entities/Task.js';

/**
 * Mongoose Document shape (Infrastructure Layer).
 *
 * Clean Architecture note:
 * This interface represents how MongoDB/Mongoose stores a Task.
 * It is strictly confined to the Infrastructure layer—Domain and Application
 * layers never import `TaskDocument` or `TaskModel`.
 */
export interface TaskDocument {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<TaskDocument>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
      required: true,
    },
    createdAt: { type: Date, required: true },
    updatedAt: { type: Date, required: true },
  },
  {
    versionKey: false,
  },
);

export const TaskModel = mongoose.model<TaskDocument>('Task', taskSchema);
