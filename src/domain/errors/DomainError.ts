/**
 * Base class for domain-level errors.
 * Notice there are NO HTTP status codes here—the Domain layer
 * has no knowledge of Express, HTTP, or databases.
 */
export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {}

export class NotFoundError extends DomainError {}

export class ConflictError extends DomainError {}
