import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import {loadEnv, type Env} from './config/env.ts';
import {createLogger, type Logger} from './logging/logger.ts';
import {createErrorHandler} from './middleware/error-handler.ts';
import {notFoundHandler} from './middleware/not-found.ts';
import {createHealthRouter} from './routes/health.ts';
import {createV1Router} from './routes/v1/index.ts';
import {GameSessionService} from './services/game-session-service.ts';
import {InMemorySessionStore} from './services/in-memory-session-store.ts';

export interface CreateAppOptions {
  env?: Env;
  logger?: Logger;
  sessionStore?: InMemorySessionStore;
}

export function createApp(options: CreateAppOptions = {}) {
  const env = options.env ?? loadEnv();
  const logger = options.logger ?? createLogger(env);
  const sessionStore = options.sessionStore ?? new InMemorySessionStore();
  const sessionService = new GameSessionService(sessionStore);
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGINS,
    }),
  );
  app.use(express.json({limit: '32kb'}));

  app.use(createHealthRouter());
  app.use('/v1', createV1Router(sessionService));

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));

  return app;
}
