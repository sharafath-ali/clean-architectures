import { NextFunction, Request, Response } from 'express';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../../domain/errors/DomainError.js';

/**
 * Express Error-Handling Middleware (Presentation Layer).
 *
 * Clean Architecture note:
 * Translates framework-agnostic Domain errors into HTTP status codes.
 * Because this mapping lives here, Domain and Application layers never
 * need to know what HTTP status code corresponds to a business error.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ValidationError) {
    res.status(400).json({ error: err.name, message: err.message });
    return;
  }

  if (err instanceof NotFoundError) {
    res.status(404).json({ error: err.name, message: err.message });
    return;
  }

  if (err instanceof ConflictError) {
    res.status(409).json({ error: err.name, message: err.message });
    return;
  }

  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'InternalServerError',
    message: 'An unexpected error occurred.',
  });
}
