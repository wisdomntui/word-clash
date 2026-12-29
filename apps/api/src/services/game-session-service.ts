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
  HttpError,
  notFoundError,
  validationError,
} from '../errors/http-errors.ts';
import {toSessionDto, type SessionDto} from '../lib/session-dto.ts';
import {MatchEventType} from './match-event-types.ts';
import type {SessionStore, StoredSession} from './session-store.ts';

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

/** Only one production dictionary is loaded today; pins ensure deploys do not change word validity mid-match. */
function assertDictionaryAvailableForSession(stored: StoredSession): void {
  const {manifest} = getProductionDictionary();

  if (
    stored.dictionaryId !== manifest.id ||
    stored.dictionaryVersion !== manifest.version
  ) {
    throw new HttpError(
      503,
      'DICTIONARY_MISMATCH',
      'This match was created with a different dictionary version and cannot continue.',
    );
  }
}

async function requireSession(
  store: SessionStore,
  sessionId: string,
): Promise<StoredSession> {
  const stored = await store.get(sessionId);
  if (!stored) {
    throw notFoundError(`Session ${sessionId} was not found`);
  }
  assertDictionaryAvailableForSession(stored);
  return stored;
}

export class GameSessionService {
  constructor(private readonly store: SessionStore) {}

  async createSession(input: CreateGameSessionInput): Promise<SessionResponse> {
    let session: GameSession;
    try {
      session = createGameSession(input);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Invalid session setup';
      throw validationError(message);
    }

    const {manifest} = getProductionDictionary();
    const sessionId = randomUUID();
    const record = {
      dictionaryId: manifest.id,
      dictionaryVersion: manifest.version,
      session,
    };

    await this.store.create(sessionId, record, {
      type: MatchEventType.SessionCreated,
      payload: {
        players: input.players,
        roundsToPlay: input.roundsToPlay,
      },
    });

    return {
      sessionId,
      session: toSessionDto(session),
    };
  }

  async getSession(sessionId: string): Promise<SessionResponse> {
    const stored = await requireSession(this.store, sessionId);
    return {
      sessionId,
      session: toSessionDto(stored.session),
    };
  }

  async startRound(
    sessionId: string,
    startingWord: string,
  ): Promise<SessionResponse> {
    const stored = await requireSession(this.store, sessionId);
    const {dictionary} = getProductionDictionary();

    let result;
    try {
      result = startRound(stored.session, startingWord, dictionary);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to start round';
      throw domainError(422, 'START_ROUND_REJECTED', message);
    }

    if (!result.accepted) {
      rejectReason(result.reason);
    }

    await this.store.save(
      sessionId,
      result.session,
      {
        type: MatchEventType.RoundStarted,
        roundInstanceId: result.session.activeRoundInstanceId,
        payload: {startingWord},
      },
      {expectedUpdatedAt: stored.updatedAt},
    );

    return {
      sessionId,
      session: toSessionDto(result.session),
    };
  }

  async submitMove(
    sessionId: string,
    playerId: string,
    word: string,
  ): Promise<SessionResponse> {
    const stored = await requireSession(this.store, sessionId);
    const {dictionary} = getProductionDictionary();
    const result = submitSessionMove(
      stored.session,
      playerId,
      word,
      dictionary,
    );

    if (!result.accepted) {
      rejectReason(result.reason);
    }

    await this.store.save(
      sessionId,
      result.session,
      {
        type: MatchEventType.MoveAccepted,
        roundInstanceId: result.session.activeRoundInstanceId,
        payload: {playerId, word},
      },
      {expectedUpdatedAt: stored.updatedAt},
    );

    return {
      sessionId,
      session: toSessionDto(result.session),
    };
  }

  async expireTurn(sessionId: string): Promise<SessionResponse> {
    const stored = await requireSession(this.store, sessionId);
    const {dictionary} = getProductionDictionary();
    const result = expireSessionTurn(stored.session, dictionary);

    if (!result.accepted) {
      rejectReason(result.reason);
    }

    await this.store.save(
      sessionId,
      result.session,
      {
        type: MatchEventType.TurnExpired,
        roundInstanceId: result.session.activeRoundInstanceId,
        payload: {},
      },
      {expectedUpdatedAt: stored.updatedAt},
    );

    return {
      sessionId,
      session: toSessionDto(result.session),
    };
  }

  async completeRound(sessionId: string): Promise<SessionResponse> {
    const stored = await requireSession(this.store, sessionId);
    const result = completeRound(stored.session);

    if (!result.accepted) {
      rejectReason(result.reason);
    }

    await this.store.save(
      sessionId,
      result.session,
      {
        type: MatchEventType.RoundCompleted,
        roundInstanceId: stored.session.activeRoundInstanceId,
        payload: {},
      },
      {expectedUpdatedAt: stored.updatedAt},
    );

    return {
      sessionId,
      session: toSessionDto(result.session),
    };
  }
}