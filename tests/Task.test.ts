import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Task } from '../src/domain/entities/Task.js';
import { ValidationError } from '../src/domain/errors/DomainError.js';

describe('Task Domain Entity', () => {
  it('creates a valid task with default status and priority', () => {
    const task = Task.create({
      id: 'task-1',
      title: '  Learn Clean Architecture  ',
      description: '  Study the dependency rule  ',
    });

    assert.equal(task.id, 'task-1');
    assert.equal(task.title, 'Learn Clean Architecture');
    assert.equal(task.description, 'Study the dependency rule');
    assert.equal(task.status, 'pending');
    assert.equal(task.priority, 'medium');
  });

  it('throws ValidationError when title is shorter than 3 characters', () => {
    assert.throws(
      () => Task.create({ id: 'task-2', title: 'ab' }),
      ValidationError,
    );
  });

  it('throws ValidationError on invalid status update', () => {
    const task = Task.create({ id: 'task-3', title: 'Valid title' });

    assert.throws(
      () => task.updateDetails({ status: 'archived' as never }),
      ValidationError,
    );
  });
});
