import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { CreateTaskUseCase } from '../src/application/use-cases/CreateTaskUseCase.js';
import { DeleteTaskUseCase } from '../src/application/use-cases/DeleteTaskUseCase.js';
import { GetTaskByIdUseCase } from '../src/application/use-cases/GetTaskByIdUseCase.js';
import { ListTasksUseCase } from '../src/application/use-cases/ListTasksUseCase.js';
import { UpdateTaskUseCase } from '../src/application/use-cases/UpdateTaskUseCase.js';
import { NotFoundError } from '../src/domain/errors/DomainError.js';
import { InMemoryTaskRepository } from '../src/infrastructure/database/in-memory/InMemoryTaskRepository.js';

describe('Task Use Cases (with InMemoryTaskRepository)', () => {
  let repo: InMemoryTaskRepository;
  let createTask: CreateTaskUseCase;
  let getTaskById: GetTaskByIdUseCase;
  let listTasks: ListTasksUseCase;
  let updateTask: UpdateTaskUseCase;
  let deleteTask: DeleteTaskUseCase;

  beforeEach(() => {
    repo = new InMemoryTaskRepository();
    createTask = new CreateTaskUseCase(repo);
    getTaskById = new GetTaskByIdUseCase(repo);
    listTasks = new ListTasksUseCase(repo);
    updateTask = new UpdateTaskUseCase(repo);
    deleteTask = new DeleteTaskUseCase(repo);
  });

  it('creates, fetches, updates, lists, and deletes a task', async () => {
    const created = await createTask.execute({
      title: 'Build Express + Mongo backend',
      priority: 'high',
    });

    assert.equal(created.title, 'Build Express + Mongo backend');
    assert.equal(created.status, 'pending');
    assert.equal(created.priority, 'high');

    const fetched = await getTaskById.execute(created.id);
    assert.equal(fetched.id, created.id);

    const updated = await updateTask.execute({
      id: created.id,
      status: 'completed',
    });
    assert.equal(updated.status, 'completed');

    const completedList = await listTasks.execute({ status: 'completed' });
    assert.equal(completedList.length, 1);

    await deleteTask.execute(created.id);

    await assert.rejects(
      () => getTaskById.execute(created.id),
      NotFoundError,
    );
  });
});
