import {
  scoreRound,
  type MatchState,
  type Player,
  type RoundState,
} from '../lib/game-engine.ts';

export type StandingRow = {
  player: Player;
  rank: number;
  points: number;
  eliminated: boolean;
};

function assignRanks(
  ordered: Array<{player: Player; points: number; eliminated: boolean}>,
): StandingRow[] {
  let previousPoints: number | null = null;
  let rank = 0;

  return ordered.map((row, index) => {
    if (previousPoints !== row.points) {
      rank = index + 1;
      previousPoints = row.points;
    }

    return {...row, rank};
  });
}

export function roundStandingRows(round: RoundState): StandingRow[] {
  const scores = scoreRound(round);
  const eliminationOrder = new Map(
    round.eliminatedPlayerOrder.map((playerId, index) => [playerId, index]),
  );

  const ordered = [...round.players]
    .map((player) => ({
      player,
      points: scores[player.id] ?? 0,
      eliminated: round.eliminatedPlayerIds.has(player.id),
    }))
    .sort((left, right) => {
      const pointDelta = right.points - left.points;
      if (pointDelta !== 0) {
        return pointDelta;
      }

      const leftOrder = eliminationOrder.get(left.player.id);
      const rightOrder = eliminationOrder.get(right.player.id);
      if (leftOrder == null && rightOrder == null) {
        return 0;
      }
      if (leftOrder == null) {
        return -1;
      }
      if (rightOrder == null) {
        return 1;
      }
      return rightOrder - leftOrder;
    });

  return assignRanks(ordered);
}

export function matchStandingRows(match: MatchState): StandingRow[] {
  const winnerId = match.winnerId;
  const ordered = [...match.players]
    .map((player) => ({
      player,
      points: match.scores[player.id] ?? 0,
      eliminated: false,
    }))
    .sort((left, right) => {
      if (winnerId) {
        if (left.player.id === winnerId) {
          return -1;
        }
        if (right.player.id === winnerId) {
          return 1;
        }
      }

      return right.points - left.points;
    });

  if (!winnerId) {
    return assignRanks(ordered);
  }

  // Sudden death can crown a player who does not have the highest score.
  let previousPoints: number | null = null;
  let rank = 1;

  return ordered.map((row, index) => {
    if (index === 0) {
      return {...row, rank: 1};
    }

    if (previousPoints !== row.points) {
      rank = index + 1;
      previousPoints = row.points;
    }

    return {...row, rank};
  });
}

export function formatRoundPoints(points: number): string {
  const sign = points > 0 ? '+' : '';
  return `${sign}${points} ${points === 1 ? 'pt' : 'pts'}`;
}

export function formatMatchPoints(points: number): string {
  return `${points} ${points === 1 ? 'pt' : 'pts'}`;
}

export function roundResultNote(
  match: MatchState,
  matchComplete: boolean,
  stalemate: boolean,
): string | null {
  if (matchComplete && match.suddenDeath) {
    return 'Sudden death decided the match.';
  }

  if (matchComplete) {
    return 'The match is over.';
  }

  if (
    match.suddenDeath &&
    match.roundsPlayed > match.roundsToPlay &&
    stalemate
  ) {
    return 'Sudden-death stalemate. No points were awarded. Play another sudden-death round.';
  }

  if (match.suddenDeath) {
    return stalemate
      ? 'Stalemate. No points were awarded. Scores are tied, so sudden death is next.'
      : 'Scores are tied. Sudden death decides the match.';
  }

  if (stalemate) {
    return 'Stalemate. No points were awarded.';
  }

  return null;
}
