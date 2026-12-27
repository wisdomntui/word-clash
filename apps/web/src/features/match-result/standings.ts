import type {MatchState} from '../../services/game-engine.ts';
import {assignStandingRanks} from '../../utils/assign-standing-ranks.ts';
import type {StandingRow} from '../../types/standings.ts';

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
    return assignStandingRanks(ordered);
  }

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

export function formatMatchPoints(points: number): string {
  return `${points} ${points === 1 ? 'pt' : 'pts'}`;
}