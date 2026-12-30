import type {PrismaClient} from '@prisma/client';
import {Router} from 'express';
import {createRequireBearerAuth} from '../../middleware/require-bearer-auth.ts';
import type {GameSessionService} from '../../services/game-session-service.ts';
import {GuestAuthService} from '../../services/guest-auth-service.ts';
import {createAuthRouter} from './auth.ts';
import {createDictionaryRouter} from './dictionary.ts';
import {createSessionsRouter} from './sessions.ts';

export interface CreateV1RouterOptions {
  sessionService: GameSessionService;
  prisma: PrismaClient;
  authTokenPepper: string;
}

export function createV1Router(options: CreateV1RouterOptions): Router {
  const router = Router();
  const guestAuth = new GuestAuthService(
    options.prisma,
    options.authTokenPepper,
  );
  const requireBearerAuth = createRequireBearerAuth(guestAuth);

  router.use(createDictionaryRouter());
  router.use(
    createAuthRouter({
      guestAuth,
      requireBearerAuth,
    }),
  );
  router.use(createSessionsRouter(options.sessionService));

  return router;
}
