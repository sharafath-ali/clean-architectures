/**
 * Base class for domain-level errors (Domain Layer).
 *
 * Clean Architecture note:
 * Notice there are NO HTTP status codes (400, 404, 409) here.
 * The Domain layer must stay completely unaware of Express, HTTP, or databases.
 * Translating these errors into HTTP status codes is the Presentation layer's job
 * (see `src/presentation/http/middlewares/errorHandler.ts`).
 */
export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** Thrown when input or state violates a domain invariant/business rule. */
export class ValidationError extends DomainError {}

/** Thrown when a requested domain entity does not exist. */
export class NotFoundError extends DomainError {}

/** Thrown when an operation conflicts with the current state of an entity. */
export class ConflictError extends DomainError {}
