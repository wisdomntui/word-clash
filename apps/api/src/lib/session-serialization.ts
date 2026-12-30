import {
  MatchStatus,
  RoundEndReason,
  RoundStatus,
  SessionPhase,
  type GameSession,
  type MatchState,
  type RoundState,
} from '@word-clash/game-engine';
import {InvalidStoredSessionError} from '../errors/session-store-errors.ts';
import {
  serializedGameSessionSchema,
  type ValidatedSerializedGameSession,
} from './session-state-schema.ts';

type SerializedRoundState = Omit<
  RoundState,
  'usedWords' | 'eliminatedPlayerIds'
> & {
  usedWords: string[];
  eliminatedPlayerIds: string[];
};

type SerializedMatchState = Omit<MatchState, 'recordedRoundInstanceIds'> & {
  recordedRoundInstanceIds: string[];
};

export type SerializedGameSession = Omit<
  GameSession,
  'match' | 'currentRound' | 'lastCompletedRound'
> & {
  match: SerializedMatchState;
  currentRound: SerializedRoundState | null;
  lastCompletedRound: SerializedRoundState | null;
};

function serializeRound(round: RoundState): SerializedRoundState {
  return {
    players: round.players.map((player) => ({...player})),
    currentWord: round.currentWord,
    usedWords: [...round.usedWords],
    eliminatedPlayerIds: [...round.eliminatedPlayerIds],
    activePlayerIndex: round.activePlayerIndex,
    status: round.status,
    winnerId: round.winnerId,
    endReason: round.endReason,
    eliminatedPlayerOrder: [...round.eliminatedPlayerOrder],
  };
}

type ValidatedSerializedRound = NonNullable<
  ValidatedSerializedGameSession['currentRound']
>;

function deserializeRound(round: ValidatedSerializedRound): RoundState {
  return {
    players: round.players.map((player) => ({...player})),
    currentWord: round.currentWord,
    usedWords: new Set(round.usedWords),
    eliminatedPlayerIds: new Set(round.eliminatedPlayerIds),
    activePlayerIndex: round.activePlayerIndex,
    status: round.status as RoundStatus,
    winnerId: round.winnerId,
    endReason: round.endReason as RoundEndReason | null,
    eliminatedPlayerOrder: [...round.eliminatedPlayerOrder],
  };
}

function serializeMatch(match: MatchState): SerializedMatchState {
  return {
    players: match.players.map((player) => ({...player})),
    scores: {...match.scores},
    roundsToPlay: match.roundsToPlay,
    roundsPlayed: match.roundsPlayed,
    status: match.status,
    winnerId: match.winnerId,
    suddenDeath: match.suddenDeath,
    recordedRoundInstanceIds: [...match.recordedRoundInstanceIds],
  };
}

function deserializeMatch(
  match: ValidatedSerializedGameSession['match'],
): MatchState {
  return {
    players: match.players.map((player) => ({...player})),
    scores: {...match.scores},
    roundsToPlay: match.roundsToPlay,
    roundsPlayed: match.roundsPlayed,
    status: match.status as MatchStatus,
    winnerId: match.winnerId,
    suddenDeath: match.suddenDeath,
    recordedRoundInstanceIds: new Set(match.recordedRoundInstanceIds),
  };
}

export function serializeGameSession(session: GameSession): SerializedGameSession {
  return {
    match: serializeMatch(session.match),
    phase: session.phase,
    currentRound: session.currentRound
      ? serializeRound(session.currentRound)
      : null,
    lastCompletedRound: session.lastCompletedRound
      ? serializeRound(session.lastCompletedRound)
      : null,
    activeRoundInstanceId: session.activeRoundInstanceId,
    nextRoundInstanceSequence: session.nextRoundInstanceSequence,
  };
}

export function deserializeGameSession(
  data: ValidatedSerializedGameSession,
): GameSession {
  return {
    match: deserializeMatch(data.match),
    phase: data.phase as SessionPhase,
    currentRound: data.currentRound
      ? deserializeRound(data.currentRound)
      : null,
    lastCompletedRound: data.lastCompletedRound
      ? deserializeRound(data.lastCompletedRound)
      : null,
    activeRoundInstanceId: data.activeRoundInstanceId,
    nextRoundInstanceSequence: data.nextRoundInstanceSequence,
  };
}

export function parseStoredSessionState(value: unknown): GameSession {
  const parsed = serializedGameSessionSchema.safeParse(value);
  if (!parsed.success) {
    throw new InvalidStoredSessionError();
  }

  return deserializeGameSession(parsed.data);
}