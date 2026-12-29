import type {ErrorRequestHandler} from 'express';
import {ZodError} from 'zod';
import {loadEnv} from '../config/env.ts';
import {
  ConcurrentSessionUpdateError,
  InvalidStoredSessionError,
} from '../errors/session-store-errors.ts';
import {HttpError, validationError} from '../errors/http-errors.ts';
import type {Logger} from '../logging/logger.ts';

function isJsonParseError(err: unknown): err is SyntaxError & {status?: number; type?: string} {
  if (!(err instanceof SyntaxError)) {
    return false;
  }

  const withMeta = err as SyntaxError & {status?: number; type?: string; statusCode?: number};
  return (
    withMeta.type === 'entity.parse.failed' ||
    withMeta.status === 400 ||
    withMeta.statusCode === 400
  );
}

export function createErrorHandler(logger: Logger): ErrorRequestHandler {
  return (err, _req, res, _next) => {
    if (err instanceof ZodError) {
      const httpError = validationError('Request validation failed', err.issues);
      res.status(httpError.statusCode).json(httpError.toJSON());
      return;
    }

    if (isJsonParseError(err)) {
      const httpError = validationError('Request body must be valid JSON');
      res.status(httpError.statusCode).json(httpError.toJSON());
      return;
    }

    if (err instanceof HttpError) {
      res.status(err.statusCode).json(err.toJSON());
      return;
    }

    if (err instanceof InvalidStoredSessionError) {
      res.status(500).json({
        error: {
          code: 'STORED_SESSION_INVALID',
          message: err.message,
          details: [],
        },
      });
      return;
    }

    if (err instanceof ConcurrentSessionUpdateError) {
      res.status(409).json({
        error: {
          code: 'SESSION_CONFLICT',
          message: err.message,
          details: [],
        },
      });
      return;
    }

    const env = loadEnv();
    logger.error({err}, 'Unhandled API error');

    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message:
          env.NODE_ENV === 'production'
            ? 'An unexpected error occurred.'
            : err instanceof Error
              ? err.message
              : 'An unexpected error occurred.',
        details: [],
      },
    });
  };
}
