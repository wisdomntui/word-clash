import {Router} from 'express';
import type {GameSessionService} from '../../services/game-session-service.ts';
import {createDictionaryRouter} from './dictionary.ts';
import {createSessionsRouter} from './sessions.ts';

export function createV1Router(service: GameSessionService): Router {
  const router = Router();

  router.use(createDictionaryRouter());
  router.use(createSessionsRouter(service));

  return router;
}
