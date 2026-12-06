# Express + MongoDB in Clean Architecture (Learning Guide)

An educational TypeScript backend built with **Express** and **MongoDB (Mongoose)** to teach **Clean Architecture** (Robert C. Martin / Uncle Bob) through a practical Task Management API.

---

## Why Clean Architecture?

In a typical Express + MongoDB app, route handlers often import Mongoose models directly, validate input, run business rules, and send HTTP responses all in one place. That works for small scripts, but as an app grows:

- You **cannot test business rules** without spinning up MongoDB and Express.
- Changing your database (e.g., MongoDB -> PostgreSQL) or web framework requires rewriting business logic.
- Business rules get scattered across controllers, middleware, and Mongoose hooks.

**Clean Architecture** solves this by organizing code into concentric layers with one strict rule:

> **The Dependency Rule:** Source code dependencies can only point **inward**. Inner layers know nothing about outer layers.

---

## Architecture & Dependency Rule

```text
┌─────────────────────────────────────────────────────────────────────┐
│  MAIN / COMPOSITION ROOT (src/main/)                                │
│  Wires concrete implementations into Use Cases & Controllers        │
└───────────────┬───────────────────────────────────┬─────────────────┘
                │                                   │
                ▼                                   ▼
┌───────────────────────────────┐   ┌─────────────────────────────────┐
│  PRESENTATION (Express)       │   │  INFRASTRUCTURE (Mongoose/Mem)  │
│  Routes, Controllers,         │   │  MongoTaskRepository,           │
│  Error Handler                │   │  InMemoryTaskRepository         │
└───────────────┬───────────────┘   └───────────────┬─────────────────┘
                │ calls                             │ implements
                ▼                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│  APPLICATION (src/application/)                                     │
│  Use Cases (CreateTask, UpdateTask, ...), DTOs                      │
└───────────────────────────────────┬─────────────────────────────────┘
                                    │ uses
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│  DOMAIN (src/domain/)  — THE CORE                                   │
│  Entities (Task), Repository Interfaces (TaskRepository),           │
│  Domain Errors (ValidationError, NotFoundError)                     │
│  * Zero imports from Express, Mongoose, or any external library *   │
└─────────────────────────────────────────────────────────────────────┘
```

### Dependency Inversion in Action

Notice how **Application** needs to save a `Task` to MongoDB, yet **Application** is an *inner* layer and **MongoDB** is an *outer* layer:

1. **Domain** defines the interface (`TaskRepository`) — *what* operations are needed.
2. **Application** (`CreateTaskUseCase`) depends only on that `TaskRepository` interface.
3. **Infrastructure** (`MongoTaskRepository`) **implements** `TaskRepository` using Mongoose.
4. **Main** (`src/main/container.ts`) injects `MongoTaskRepository` into `CreateTaskUseCase` at startup.

Because of this, you can swap `MongoTaskRepository` for `InMemoryTaskRepository` with a single environment variable (`STORAGE_DRIVER=memory`) without touching a single line of Domain or Application code.

### The Mental Model: Wiring Outside-In

In `src/main/container.ts`, we wire dependencies from the outside in:

```text
MongoTaskRepository  ──►  Use Cases (Business Logic)  ──►  TaskController  ──►  Express App
```

- **Express never touches MongoDB directly** — it only calls Use Cases (via `TaskController`).
- **Use Cases never know about MongoDB or Express** — they only talk to the `TaskRepository` interface.
- Express is just a **delivery mechanism** (swappable for CLI/GraphQL), and MongoDB is just a **storage plugin** (swappable for `InMemoryTaskRepository` in tests).

---

## Layer-by-Layer Guide

### 1. Domain Layer (`src/domain/`)
The innermost layer. Contains enterprise/core business rules.
- **What belongs here:** Entities, Value Objects, Domain Errors, Repository Interfaces (Ports).
- **What does NOT belong here:** Express `Request`/`Response`, HTTP status codes (`404`, `400`), Mongoose schemas, `ObjectId`s, environment variables.
- **Files:**
  - `src/domain/entities/Task.ts` — `Task` entity with invariants (e.g., title length 3–120 chars, valid status/priority).
  - `src/domain/repositories/TaskRepository.ts` — Persistence contract (`save`, `findById`, `findAll`, `deleteById`, `nextId`).
  - `src/domain/errors/DomainError.ts` — Pure business errors (`ValidationError`, `NotFoundError`, `ConflictError`).

### 2. Application Layer (`src/application/`)
Contains application-specific business workflows (**Use Cases**).
- **What belongs here:** One class per use case, Input/Output DTOs, mappers from Entity -> Output DTO.
- **What does NOT belong here:** HTTP verbs/headers/status codes, database queries.
- **Files:**
  - `src/application/dtos/TaskDto.ts` — Defines Input DTOs (`CreateTaskInput`, `UpdateTaskInput`, `ListTasksInput`), Output DTO (`TaskOutput`), and `toTaskOutput()` to convert Domain `Task` entities into plain, JSON-ready objects so outer layers never touch raw entities.
  - `src/application/use-cases/CreateTaskUseCase.ts`
  - `src/application/use-cases/GetTaskByIdUseCase.ts`
  - `src/application/use-cases/ListTasksUseCase.ts`
  - `src/application/use-cases/UpdateTaskUseCase.ts`
  - `src/application/use-cases/DeleteTaskUseCase.ts`

### 3. Infrastructure Layer (`src/infrastructure/`)
Adapters that talk to external tools (databases, email services, file systems, third-party APIs).
- **What belongs here:** Mongoose schemas/models, repository implementations, database connection setup.
- **Key pattern:** Mapping between database documents (`TaskDocument`) and Domain entities (`Task.reconstitute(...)`) so Mongoose never leaks into the rest of the app.
- **Files:**
  - `src/infrastructure/database/mongoose/connection.ts`
  - `src/infrastructure/database/mongoose/models/TaskModel.ts`
  - `src/infrastructure/database/mongoose/repositories/MongoTaskRepository.ts`
  - `src/infrastructure/database/in-memory/InMemoryTaskRepository.ts`

### 4. Presentation Layer (`src/presentation/`)
Adapters that handle user/network interaction (here: HTTP via Express).
- **What belongs here:** Express app setup, routers, controllers, HTTP error-mapping middleware.
- **Key pattern:** Controllers parse HTTP input, call a Use Case, and format HTTP output. `errorHandler.ts` translates `DomainError` subclasses into HTTP status codes (`ValidationError` -> `400`, `NotFoundError` -> `404`, `ConflictError` -> `409`).
- **Files:**
  - `src/presentation/http/app.ts`
  - `src/presentation/http/routes/taskRoutes.ts`
  - `src/presentation/http/controllers/TaskController.ts`
  - `src/presentation/http/middlewares/errorHandler.ts`

### 5. Main / Composition Root (`src/main/`)
The outermost layer where everything is assembled.
- **Files:**
  - `src/main/container.ts` — Manual Dependency Injection (no magic IoC framework needed, so every dependency is explicit and easy to trace).
  - `src/main/server.ts` — Loads config, connects to MongoDB (if enabled), starts Express, and handles graceful shutdown.

---

## Request Lifecycle (`POST /api/tasks`)

Tracing a single request helps cement how the layers interact:

1. **Express Router** (`taskRoutes.ts`) matches `POST /api/tasks` -> `taskController.create`.
2. **Controller** (`TaskController.ts`) extracts `req.body`, checks basic shape, and calls `createTask.execute({ title, description, priority })`.
3. **Use Case** (`CreateTaskUseCase.ts`) asks `taskRepository.nextId()` for an ID, calls `Task.create(...)`, and passes the entity to `taskRepository.save(task)`.
4. **Entity** (`Task.ts`) validates the title length and priority. If invalid, it throws `ValidationError`.
5. **Repository Adapter** (`MongoTaskRepository.ts`) converts the `Task` entity into a Mongoose update/upsert and persists it to MongoDB.
6. **Controller** receives a plain `TaskOutput` DTO and responds with `201 Created`.
7. *(If an error was thrown)* **Error Handler** (`errorHandler.ts`) catches `ValidationError` and returns `400 Bad Request`.

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```

3. **Run the server:**
   - **With MongoDB** (ensure MongoDB is running at `MONGO_URI`):
     ```bash
     npm run dev
     ```
   - **Without MongoDB** (uses `InMemoryTaskRepository`):
     ```powershell
     $env:STORAGE_DRIVER="memory"; npm run dev
     ```

## Scripts

- `npm run dev` — Start dev server with `tsx watch`
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled JS from `dist/`
- `npm run typecheck` — Type-check without emitting files
- `npm test` — Run unit tests (`tests/`) using Node's built-in test runner

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check |
| `POST` | `/api/tasks` | Create a task (`title`, optional `description`, `priority`) |
| `GET` | `/api/tasks` | List tasks (optional `?status=pending\|in_progress\|completed`) |
| `GET` | `/api/tasks/:id` | Get a single task by ID |
| `PATCH` | `/api/tasks/:id` | Update a task (`title`, `description`, `status`, `priority`) |
| `DELETE` | `/api/tasks/:id` | Delete a task |

### Example Request (PowerShell)

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/tasks `
  -ContentType "application/json" `
  -Body '{"title":"Study Clean Architecture","priority":"high"}'
```
