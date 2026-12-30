import type {PrismaClient} from '@prisma/client';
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
import type {SessionStore} from './services/session-store.ts';

export interface CreateAppOptions {
  env?: Env;
  logger?: Logger;
  sessionStore: SessionStore;
  prisma: PrismaClient;
}

export function createApp(options: CreateAppOptions) {
  const env = options.env ?? loadEnv();
  const logger = options.logger ?? createLogger(env);
  const sessionService = new GameSessionService(options.sessionStore);
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGINS,
    }),
  );
  app.use(express.json({limit: '32kb'}));

  app.use(createHealthRouter(options.prisma));
  app.use(
    '/v1',
    createV1Router({
      sessionService,
      prisma: options.prisma,
      authTokenPepper: env.AUTH_TOKEN_PEPPER,
    }),
  );

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));

  return app;
}