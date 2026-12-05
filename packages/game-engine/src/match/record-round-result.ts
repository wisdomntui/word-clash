import {scoreRound} from '../scoring.ts';
import type {RoundState} from '../game-types.ts';
import type {MatchState} from './match-types.ts';
import {MatchEndReason, MatchStatus} from '../enums.ts';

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

export function recordRoundResult(
  match: MatchState,
  round: RoundState,
): RecordRoundResult {
  if (match.status === 'completed') {
    return {accepted: false, reason: MatchEndReason.MATCH_COMPLETED};
  }

  if (round.status !== 'completed') {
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

  // In sudden death, the winner of the round wins the match.
  if (match.suddenDeath) {
    if (round.endReason === 'winner' && round.winnerId) {
      return {
        accepted: true,
        state: {
          ...match,
          scores,
          roundsPlayed,
          status: MatchStatus.Completed,
          winnerId: round.winnerId,
        },
      };
    }

    // A stalemate doesn't decide sudden death. Another round is needed.
    return {
      accepted: true,
      state: {
        ...match,
        scores,
        roundsPlayed,
        suddenDeath: true,
      },
    };
  }

  // Continue the scheduled rounds if more remain.
  if (roundsPlayed < match.roundsToPlay) {
    return {
      accepted: true,
      state: {
        ...match,
        scores,
        roundsPlayed,
      },
    };
  }

  const leadingPlayers = getLeadingPlayers(scores);

  // One player has the highest total score: the match is over.
  if (leadingPlayers.length === 1) {
    return {
      accepted: true,
      state: {
        ...match,
        scores,
        roundsPlayed,
        status: MatchStatus.Completed,
        winnerId: leadingPlayers[0]!,
      },
    };
  }

  // Multiple players are tied at the top: start sudden death.
  return {
    accepted: true,
    state: {
      ...match,
      scores,
      roundsPlayed,
      suddenDeath: true,
    },
  };
}
