import {Router} from 'express';
import {validateRequest} from '../../middleware/validate.ts';
import {
  createSessionBodySchema,
  sessionIdParamsSchema,
  startRoundBodySchema,
  submitMoveBodySchema,
} from '../../schemas/sessions.ts';
import type {GameSessionService} from '../../services/game-session-service.ts';

function sessionIdFromParams(params: {sessionId?: string | string[]}): string {
  const value = params.sessionId;
  return Array.isArray(value) ? value[0] ?? '' : (value ?? '');
}

export function createSessionsRouter(service: GameSessionService): Router {
  const router = Router();

  router.post(
    '/sessions',
    validateRequest(createSessionBodySchema),
    async (req, res) => {
      const result = await service.createSession(req.body);
      res.status(201).json(result);
    },
  );

  router.get(
    '/sessions/:sessionId',
    validateRequest(sessionIdParamsSchema, 'params'),
    async (req, res) => {
      const result = await service.getSession(sessionIdFromParams(req.params));
      res.json(result);
    },
  );

  router.post(
    '/sessions/:sessionId/rounds',
    validateRequest(sessionIdParamsSchema, 'params'),
    validateRequest(startRoundBodySchema),
    async (req, res) => {
      const result = await service.startRound(
        sessionIdFromParams(req.params),
        req.body.startingWord,
      );
      res.status(201).json(result);
    },
  );

  router.post(
    '/sessions/:sessionId/moves',
    validateRequest(sessionIdParamsSchema, 'params'),
    validateRequest(submitMoveBodySchema),
    async (req, res) => {
      const result = await service.submitMove(
        sessionIdFromParams(req.params),
        req.body.playerId,
        req.body.word,
      );
      res.json(result);
    },
  );

  router.post(
    '/sessions/:sessionId/expire-turn',
    validateRequest(sessionIdParamsSchema, 'params'),
    async (req, res) => {
      const result = await service.expireTurn(sessionIdFromParams(req.params));
      res.json(result);
    },
  );

  router.post(
    '/sessions/:sessionId/complete-round',
    validateRequest(sessionIdParamsSchema, 'params'),
    async (req, res) => {
      const result = await service.completeRound(
        sessionIdFromParams(req.params),
      );
      res.json(result);
    },
  );

  return router;
}