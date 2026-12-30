export type ErrorDetails = unknown[];

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details: ErrorDetails;
  };
}

export class HttpError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details: ErrorDetails;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details: ErrorDetails = [],
  ) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  toJSON(): ApiErrorBody {
    return {
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
      },
    };
  }
}

export function validationError(
  message: string,
  details: ErrorDetails = [],
): HttpError {
  return new HttpError(400, 'VALIDATION_ERROR', message, details);
}

export function notFoundError(
  message: string,
  details: ErrorDetails = [],
): HttpError {
  return new HttpError(404, 'NOT_FOUND', message, details);
}

export function unauthorizedError(
  message: string,
  details: ErrorDetails = [],
): HttpError {
  return new HttpError(401, 'UNAUTHORIZED', message, details);
}

export function forbiddenError(
  message: string,
  details: ErrorDetails = [],
): HttpError {
  return new HttpError(403, 'FORBIDDEN', message, details);
}

export function domainError(
  statusCode: 409 | 422,
  code: string,
  message: string,
  details: ErrorDetails = [],
): HttpError {
  return new HttpError(statusCode, code, message, details);
}
