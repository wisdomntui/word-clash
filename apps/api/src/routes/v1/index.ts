import type {PrismaClient} from '@prisma/client';
import {Router} from 'express';
import {createRequireBearerAuth} from '../../middleware/require-bearer-auth.ts';
import type {GameSessionService} from '../../services/game-session-service.ts';
import {createRequireSessionWhenLinked} from '../../middleware/require-session-when-linked.ts';
import {GuestAuthService} from '../../services/guest-auth-service.ts';
import {RoomService} from '../../services/room-service.ts';
import {SessionAccessService} from '../../services/session-access-service.ts';
import {createAuthRouter} from './auth.ts';
import {createDictionaryRouter} from './dictionary.ts';
import {createRoomsRouter} from './rooms.ts';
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
  const sessionAccess = new SessionAccessService(options.prisma);
  const requireSessionWhenLinked = createRequireSessionWhenLinked(
    sessionAccess,
    requireBearerAuth,
  );
  const roomService = new RoomService(options.prisma, options.sessionService);

  router.use(createDictionaryRouter());
  router.use(
    createAuthRouter({
      guestAuth,
      requireBearerAuth,
    }),
  );
  router.use(
    createRoomsRouter({
      roomService,
      requireBearerAuth,
    }),
  );
  router.use(
    createSessionsRouter({
      sessionService: options.sessionService,
      sessionAccess,
      requireSessionWhenLinked,
    }),
  );

  return router;
}
