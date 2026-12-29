export class InvalidStoredSessionError extends Error {
  readonly name = 'InvalidStoredSessionError';

  constructor(message = 'Stored session state is invalid or corrupt.') {
    super(message);
  }
}

export class ConcurrentSessionUpdateError extends Error {
  readonly name = 'ConcurrentSessionUpdateError';

  constructor(
    message = 'Session was modified concurrently. Retry the request.',
  ) {
    super(message);
  }
}