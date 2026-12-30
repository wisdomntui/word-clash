import type {Request, RequestHandler} from 'express';
import {unauthorizedError} from '../errors/http-errors.ts';
import {parseBearerToken} from '../lib/auth-token.ts';
import type {PlayerDto} from '../lib/player-dto.ts';
import type {GuestAuthService} from '../services/guest-auth-service.ts';

export type RequestWithPlayer = Request & {
  player: PlayerDto;
};

export function createRequireBearerAuth(
  guestAuth: GuestAuthService,
): RequestHandler {
  return async (req, _res, next) => {
    const token = parseBearerToken(req.headers.authorization);
    if (!token) {
      next(unauthorizedError('Missing or invalid Authorization header'));
      return;
    }

    try {
      const player = await guestAuth.findPlayerByToken(token);
      if (!player) {
        next(unauthorizedError('Invalid token'));
        return;
      }

      (req as RequestWithPlayer).player = player;
      next();
    } catch (error) {
      next(error);
    }
  };
}