import type {RequestHandler} from 'express';
import type {ZodType} from 'zod';

type RequestPart = 'body' | 'params' | 'query';

export function validateRequest<T>(
  schema: ZodType<T>,
  part: RequestPart = 'body',
): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[part]);
    if (!parsed.success) {
      next(parsed.error);
      return;
    }

    // Express 5 request fields are getters; assign to a typed bag for handlers.
    (req as typeof req & Record<RequestPart, T>)[part] = parsed.data;
    next();
  };
}
