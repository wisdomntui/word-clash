import type {RequestHandler} from 'express';
import {notFoundError} from '../errors/http-errors.ts';

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(notFoundError(`No route matches ${req.method} ${req.path}`));
};
