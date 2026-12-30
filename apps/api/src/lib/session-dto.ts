import type {GameSession, MatchState, RoundState} from '@word-clash/game-engine';

export interface MatchDto {
  players: MatchState['players'];
  scores: MatchState['scores'];
  roundsToPlay: number;
  roundsPlayed: number;
  status: MatchState['status'];
  winnerId: MatchState['winnerId'];
  suddenDeath: boolean;
  recordedRoundInstanceIds: string[];
}

export interface RoundDto {
  players: RoundState['players'];
  currentWord: string;
  usedWords: string[];
  eliminatedPlayerIds: string[];
  activePlayerIndex: number;
  status: RoundState['status'];
  winnerId: RoundState['winnerId'];
  endReason: RoundState['endReason'];
  eliminatedPlayerOrder: RoundState['eliminatedPlayerOrder'];
}

export interface SessionDto {
  match: MatchDto;
  phase: GameSession['phase'];
  currentRound: RoundDto | null;
  lastCompletedRound: RoundDto | null;
  activeRoundInstanceId: string | null;
  nextRoundInstanceSequence: number;
}

function toMatchDto(match: MatchState): MatchDto {
  return {
    players: match.players,
    scores: match.scores,
    roundsToPlay: match.roundsToPlay,
    roundsPlayed: match.roundsPlayed,
    status: match.status,
    winnerId: match.winnerId,
    suddenDeath: match.suddenDeath,
    recordedRoundInstanceIds: [...match.recordedRoundInstanceIds],
  };
}

function toRoundDto(round: RoundState): RoundDto {
  return {
    players: round.players,
    currentWord: round.currentWord,
    usedWords: [...round.usedWords],
    eliminatedPlayerIds: [...round.eliminatedPlayerIds],
    activePlayerIndex: round.activePlayerIndex,
    status: round.status,
    winnerId: round.winnerId,
    endReason: round.endReason,
    eliminatedPlayerOrder: round.eliminatedPlayerOrder,
  };
}

export function toSessionDto(session: GameSession): SessionDto {
  return {
    match: toMatchDto(session.match),
    phase: session.phase,
    currentRound: session.currentRound
      ? toRoundDto(session.currentRound)
      : null,
    lastCompletedRound: session.lastCompletedRound
      ? toRoundDto(session.lastCompletedRound)
      : null,
    activeRoundInstanceId: session.activeRoundInstanceId,
    nextRoundInstanceSequence: session.nextRoundInstanceSequence,
  };
}
