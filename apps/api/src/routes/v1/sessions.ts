import type {RequestHandler} from 'express';
import {Router} from 'express';
import {forbiddenError} from '../../errors/http-errors.ts';
import {
  assertActivePlayerForExpire,
  assertActivePlayerForMove,
} from '../../lib/linked-session-rules.ts';
import type {RequestWithPlayer} from '../../middleware/require-bearer-auth.ts';
import {
  type RequestWithSessionGate,
  sessionIdFromParams,
} from '../../middleware/require-session-when-linked.ts';
import {validateRequest} from '../../middleware/validate.ts';
import {
  createSessionBodySchema,
  sessionIdParamsSchema,
  startRoundBodySchema,
  submitMoveBodySchema,
} from '../../schemas/sessions.ts';
import type {GameSessionService} from '../../services/game-session-service.ts';
import type {SessionAccessService} from '../../services/session-access-service.ts';

export interface CreateSessionsRouterOptions {
  sessionService: GameSessionService;
  sessionAccess: SessionAccessService;
  requireSessionWhenLinked: RequestHandler;
}

export function createSessionsRouter(
  options: CreateSessionsRouterOptions,
): Router {
  const {sessionService: service, sessionAccess, requireSessionWhenLinked} =
    options;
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
    requireSessionWhenLinked,
    async (req, res) => {
      const result = await service.getSession(sessionIdFromParams(req.params));
      res.json(result);
    },
  );

  router.post(
    '/sessions/:sessionId/rounds',
    validateRequest(sessionIdParamsSchema, 'params'),
    requireSessionWhenLinked,
    validateRequest(startRoundBodySchema),
    async (req, res) => {
      const sessionId = sessionIdFromParams(req.params);
      const gate = req as RequestWithSessionGate;
      if (gate.sessionRoomLinked) {
        const {player} = req as RequestWithPlayer;
        await sessionAccess.assertLinkedRoomHost(sessionId, player.id);
      }

      const result = await service.startRound(sessionId, req.body.startingWord);
      res.status(201).json(result);
    },
  );

  router.post(
    '/sessions/:sessionId/moves',
    validateRequest(sessionIdParamsSchema, 'params'),
    requireSessionWhenLinked,
    validateRequest(submitMoveBodySchema),
    async (req, res) => {
      const sessionId = sessionIdFromParams(req.params);
      const gate = req as RequestWithSessionGate;
      if (gate.sessionRoomLinked) {
        const {player} = req as RequestWithPlayer;
        if (req.body.playerId !== player.id) {
          throw forbiddenError('playerId must match the authenticated player');
        }
        const current = await service.getSession(sessionId);
        assertActivePlayerForMove(current.session, player.id);
      }

      const result = await service.submitMove(
        sessionId,
        req.body.playerId,
        req.body.word,
      );
      res.json(result);
    },
  );

  router.post(
    '/sessions/:sessionId/expire-turn',
    validateRequest(sessionIdParamsSchema, 'params'),
    requireSessionWhenLinked,
    async (req, res) => {
      const sessionId = sessionIdFromParams(req.params);
      const gate = req as RequestWithSessionGate;
      if (gate.sessionRoomLinked) {
        const {player} = req as RequestWithPlayer;
        const current = await service.getSession(sessionId);
        assertActivePlayerForExpire(current.session, player.id);
      }

      const result = await service.expireTurn(sessionId);
      res.json(result);
    },
  );

  router.post(
    '/sessions/:sessionId/complete-round',
    validateRequest(sessionIdParamsSchema, 'params'),
    requireSessionWhenLinked,
    async (req, res) => {
      const result = await service.completeRound(
        sessionIdFromParams(req.params),
      );
      res.json(result);
    },
  );

  return router;
}