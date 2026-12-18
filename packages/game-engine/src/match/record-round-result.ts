import {scoreRound} from '../scoring.ts';
import type {RoundState} from '../game-types.ts';
import type {MatchState} from './match-types.ts';
import {
  MatchEndReason,
  MatchStatus,
  RoundEndReason,
  RoundStatus,
} from '../enums.ts';

export interface RecordRoundResultInput {
  roundInstanceId: string;
}

export type RecordRoundResult =
  | {accepted: true; state: MatchState}
  | {
      accepted: false;
      reason: MatchEndReason;
    };

function getLeadingPlayers(scores: Record<string, number>): string[] {
  const highestScore = Math.max(...Object.values(scores));

  return Object.entries(scores)
    .filter(([, score]) => score === highestScore)
    .map(([playerId]) => playerId);
}

function withRecordedRound(
  match: MatchState,
  roundInstanceId: string,
  partial: Omit<MatchState, 'recordedRoundInstanceIds'>,
): MatchState {
  const recordedRoundInstanceIds = new Set(match.recordedRoundInstanceIds);
  recordedRoundInstanceIds.add(roundInstanceId);

  return {
    ...partial,
    recordedRoundInstanceIds,
  };
}

export function recordRoundResult(
  match: MatchState,
  round: RoundState,
  {roundInstanceId}: RecordRoundResultInput,
): RecordRoundResult {
  if (!roundInstanceId.trim()) {
    throw new Error('A round instance ID is required.');
  }

  if (match.status === MatchStatus.Completed) {
    return {accepted: false, reason: MatchEndReason.MATCH_COMPLETED};
  }

  if (match.recordedRoundInstanceIds.has(roundInstanceId)) {
    return {accepted: false, reason: MatchEndReason.ROUND_ALREADY_RECORDED};
  }

  if (round.status !== RoundStatus.Completed) {
    return {accepted: false, reason: MatchEndReason.ROUND_NOT_COMPLETED};
  }

  const matchPlayerIds = match.players.map((player) => player.id).sort();

  const roundPlayerIds = round.players.map((player) => player.id).sort();

  if (
    matchPlayerIds.length !== roundPlayerIds.length ||
    matchPlayerIds.some((playerId, index) => playerId !== roundPlayerIds[index])
  ) {
    return {accepted: false, reason: MatchEndReason.PLAYER_MISMATCH};
  }

  const roundScores = scoreRound(round);
  const scores = {...match.scores};

  for (const player of match.players) {
    scores[player.id] =
      (scores[player.id] ?? 0) + (roundScores[player.id] ?? 0);
  }

  const roundsPlayed = match.roundsPlayed + 1;

  if (match.suddenDeath) {
    if (round.endReason === RoundEndReason.Winner && round.winnerId) {
      return {
        accepted: true,
        state: withRecordedRound(match, roundInstanceId, {
          ...match,
          scores,
          roundsPlayed,
          status: MatchStatus.Completed,
          winnerId: round.winnerId,
        }),
      };
    }

    return {
      accepted: true,
      state: withRecordedRound(match, roundInstanceId, {
        ...match,
        scores,
        roundsPlayed,
        suddenDeath: true,
      }),
    };
  }

  if (roundsPlayed < match.roundsToPlay) {
    return {
      accepted: true,
      state: withRecordedRound(match, roundInstanceId, {
        ...match,
        scores,
        roundsPlayed,
      }),
    };
  }

  const leadingPlayers = getLeadingPlayers(scores);

  if (leadingPlayers.length === 1) {
    return {
      accepted: true,
      state: withRecordedRound(match, roundInstanceId, {
        ...match,
        scores,
        roundsPlayed,
        status: MatchStatus.Completed,
        winnerId: leadingPlayers[0]!,
      }),
    };
  }

  return {
    accepted: true,
    state: withRecordedRound(match, roundInstanceId, {
      ...match,
      scores,
      roundsPlayed,
      suddenDeath: true,
    }),
  };
}