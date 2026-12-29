import pino from 'pino';
import {loadEnv} from '../config/env.ts';

export function createLogger(env = loadEnv()) {
  return pino({
    level: env.LOG_LEVEL,
    ...(env.NODE_ENV === 'test' ? {enabled: false} : {}),
  });
}

export type Logger = ReturnType<typeof createLogger>;
