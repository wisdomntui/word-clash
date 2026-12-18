import type {WordDictionary} from '../dictionary.ts';
import {SessionActionReason} from '../enums.ts';
import type {PlayerId} from '../game-types.ts';
import {expireTurn, submitMove} from '../round-transitions.ts';
import type {SubmitMoveResult} from '../round-transitions.ts';
import {SessionPhase} from './game-session-types.ts';
import type {GameSession, SessionResult} from './game-session-types.ts';

function requireActiveRound(
  session: GameSession,
): {round: NonNullable<GameSession['currentRound']>} | SessionResult {
  if (session.phase !== SessionPhase.RoundActive || !session.currentRound) {
    return {
      accepted: false,
      reason: SessionActionReason.NO_ACTIVE_ROUND,
    };
  }

  return {round: session.currentRound};
}

export type SubmitSessionMoveResult =
  | {accepted: true; session: GameSession; move: SubmitMoveResult}
  | SessionResult;

export function submitSessionMove(
  session: GameSession,
  playerId: PlayerId,
  nextWord: string,
  dictionary: WordDictionary,
): SubmitSessionMoveResult {
  const active = requireActiveRound(session);

  if ('accepted' in active) {
    return active;
  }

  const move = submitMove(active.round, playerId, nextWord, dictionary);

  if (!move.accepted) {
    return {accepted: false, reason: move.reason};
  }

  return {
    accepted: true,
    session: {
      ...session,
      currentRound: move.state,
    },
    move,
  };
}

export function expireSessionTurn(
  session: GameSession,
  dictionary: WordDictionary,
): SessionResult {
  const active = requireActiveRound(session);

  if ('accepted' in active) {
    return active;
  }

  const nextRound = expireTurn(active.round, dictionary);

  return {
    accepted: true,
    session: {
      ...session,
      currentRound: nextRound,
    },
  };
}
