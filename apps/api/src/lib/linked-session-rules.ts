import {forbiddenError} from '../errors/http-errors.ts';
import type {SessionDto} from './session-dto.ts';

export function activePlayerIdFromSession(session: SessionDto): string | null {
  const round = session.currentRound;
  if (!round) {
    return null;
  }
  return round.players[round.activePlayerIndex]?.id ?? null;
}

export function assertActivePlayerForExpire(
  session: SessionDto,
  playerId: string,
): void {
  const activePlayerId = activePlayerIdFromSession(session);
  if (activePlayerId !== playerId) {
    throw forbiddenError(
      'Only the active player can expire the turn in an online match',
    );
  }
}

export function assertActivePlayerForMove(
  session: SessionDto,
  playerId: string,
): void {
  const activePlayerId = activePlayerIdFromSession(session);
  if (activePlayerId !== playerId) {
    throw forbiddenError(
      'Only the active player can submit a move in an online match',
    );
  }
}