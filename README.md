# Express + MongoDB Clean Architecture (Task API)

An educational TypeScript backend built with **Express**, **MongoDB (Mongoose)**, and **Clean Architecture** principles.

## The Dependency Rule

Source code dependencies only point **inward**:

```text
Presentation (Express, Controllers, Routes)
        │
        ▼
Application (Use Cases, DTOs)   ◄── Infrastructure (Mongoose, InMemory Repo)
        │                                   │
        ▼                                   ▼
      Domain (Entities, Repository Interfaces, Domain Errors)
```

- **Domain (`src/domain/`)**: Pure business logic and rules (`Task` entity, `DomainError`, `TaskRepository` interface). Has **zero** imports from Express, Mongoose, or any external library.
- **Application (`src/application/`)**: Use cases (`CreateTaskUseCase`, `UpdateTaskUseCase`, etc.) and DTOs. Orchestrates domain objects and depends only on `src/domain/`.
- **Infrastructure (`src/infrastructure/`)**: Concrete database adapters (`MongoTaskRepository` with Mongoose, plus `InMemoryTaskRepository`). Implements `TaskRepository` from the Domain layer (Dependency Inversion Principle).
- **Presentation (`src/presentation/`)**: Express app, routes, `TaskController`, and `errorHandler` middleware that maps `DomainError` subclasses to HTTP status codes.
- **Main (`src/main/`)**: Composition Root (`container.ts` & `server.ts`) that wires concrete implementations into use cases and controllers.

## Getting Started

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Run in development mode:
   - With MongoDB (ensure MongoDB is running at `MONGO_URI`):
     ```bash
     npm run dev
     ```
   - Or without MongoDB using the in-memory repository:
     ```powershell
     $env:STORAGE_DRIVER="memory"; npm run dev
     ```

## Scripts

- `npm run dev` — Start dev server with `tsx watch`
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled JS from `dist/`
- `npm run typecheck` — Run `tsc --noEmit`
- `npm test` — Run unit tests (`tests/`) using Node's built-in test runner

## API Endpoints

- `GET /health` — Health check
- `POST /api/tasks` — Create a task (`{ "title": "...", "description": "...", "priority": "low|medium|high" }`)
- `GET /api/tasks` — List tasks (optional `?status=pending|in_progress|completed`)
- `GET /api/tasks/:id` — Get task by ID
- `PATCH /api/tasks/:id` — Update task (`title`, `description`, `status`, `priority`)
- `DELETE /api/tasks/:id` — Delete task
