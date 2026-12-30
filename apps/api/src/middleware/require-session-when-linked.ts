import type {Request, RequestHandler} from 'express';
import type {RequestWithPlayer} from './require-bearer-auth.ts';
import type {SessionAccessService} from '../services/session-access-service.ts';

export type RequestWithSessionGate = Request & {
  sessionRoomLinked?: boolean;
};

export function sessionIdFromParams(params: {
  sessionId?: string | string[];
}): string {
  const value = params.sessionId;
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}

export function createRequireSessionWhenLinked(
  sessionAccess: SessionAccessService,
  requireBearerAuth: RequestHandler,
): RequestHandler {
  return (req, res, next) => {
    const sessionId = sessionIdFromParams(req.params);

    void sessionAccess
      .isRoomLinkedSession(sessionId)
      .then((linked) => {
        (req as RequestWithSessionGate).sessionRoomLinked = linked;
        if (!linked) {
          next();
          return;
        }

        requireBearerAuth(req, res, (authError) => {
          if (authError) {
            next(authError);
            return;
          }

          const {player} = req as RequestWithPlayer;
          void sessionAccess
            .assertPlayerIsSessionParticipant(sessionId, player.id)
            .then(() => next())
            .catch(next);
        });
      })
      .catch(next);
  };
}