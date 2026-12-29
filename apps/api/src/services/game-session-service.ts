import {randomUUID} from 'node:crypto';
import {
  completeRound,
  createGameSession,
  expireSessionTurn,
  MatchEndReason,
  SessionActionReason,
  startRound,
  submitSessionMove,
  type CreateGameSessionInput,
  type GameSession,
} from '@word-clash/game-engine';
import {getProductionDictionary} from '../dictionary.ts';
import {
  domainError,
  notFoundError,
  validationError,
} from '../errors/http-errors.ts';
import {toSessionDto, type SessionDto} from '../lib/session-dto.ts';
import {InMemorySessionStore} from './in-memory-session-store.ts';

export interface SessionResponse {
  sessionId: string;
  session: SessionDto;
}

const sessionStateConflicts = new Set<string>([
  SessionActionReason.ROUND_ALREADY_ACTIVE,
  SessionActionReason.MATCH_ALREADY_COMPLETE,
  SessionActionReason.NO_ACTIVE_ROUND,
  SessionActionReason.INVALID_SESSION_STATE,
  MatchEndReason.MATCH_COMPLETED,
  MatchEndReason.ROUND_NOT_COMPLETED,
  MatchEndReason.ROUND_ALREADY_RECORDED,
  MatchEndReason.PLAYER_MISMATCH,
]);

function rejectReason(reason: string): never {
  const statusCode = sessionStateConflicts.has(reason) ? 409 : 422;
  const code = sessionStateConflicts.has(reason)
    ? 'SESSION_CONFLICT'
    : 'MOVE_REJECTED';
  throw domainError(statusCode, code, reason);
}

function requireSession(
  store: InMemorySessionStore,
  sessionId: string,
): GameSession {
  const session = store.get(sessionId);
  if (!session) {
    throw notFoundError(`Session ${sessionId} was not found`);
  }
  return session;
}

export class GameSessionService {
  constructor(private readonly store: InMemorySessionStore) {}

  createSession(input: CreateGameSessionInput): SessionResponse {
    let session: GameSession;
    try {
      session = createGameSession(input);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Invalid session setup';
      throw validationError(message);
    }

    const sessionId = randomUUID();
    this.store.set(sessionId, session);

    return {
      sessionId,
      session: toSessionDto(session),
    };
  }

  getSession(sessionId: string): SessionResponse {
    const session = requireSession(this.store, sessionId);
    return {
      sessionId,
      session: toSessionDto(session),
    };
  }

  startRound(sessionId: string, startingWord: string): SessionResponse {
    const session = requireSession(this.store, sessionId);
    const {dictionary} = getProductionDictionary();

    let result;
    try {
      result = startRound(session, startingWord, dictionary);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to start round';
      throw domainError(422, 'START_ROUND_REJECTED', message);
    }

    if (!result.accepted) {
      rejectReason(result.reason);
    }

    this.store.set(sessionId, result.session);
    return {
      sessionId,
      session: toSessionDto(result.session),
    };
  }

  submitMove(
    sessionId: string,
    playerId: string,
    word: string,
  ): SessionResponse {
    const session = requireSession(this.store, sessionId);
    const {dictionary} = getProductionDictionary();
    const result = submitSessionMove(session, playerId, word, dictionary);

    if (!result.accepted) {
      rejectReason(result.reason);
    }

    this.store.set(sessionId, result.session);
    return {
      sessionId,
      session: toSessionDto(result.session),
    };
  }

  expireTurn(sessionId: string): SessionResponse {
    const session = requireSession(this.store, sessionId);
    const {dictionary} = getProductionDictionary();
    const result = expireSessionTurn(session, dictionary);

    if (!result.accepted) {
      rejectReason(result.reason);
    }

    this.store.set(sessionId, result.session);
    return {
      sessionId,
      session: toSessionDto(result.session),
    };
  }

  completeRound(sessionId: string): SessionResponse {
    const session = requireSession(this.store, sessionId);
    const result = completeRound(session);

    if (!result.accepted) {
      rejectReason(result.reason);
    }

    // Always store the returned session object so completeRound's WeakMap
    // continues to guard against double-complete on the same reference.
    this.store.set(sessionId, result.session);
    return {
      sessionId,
      session: toSessionDto(result.session),
    };
  }
}
