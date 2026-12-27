import type {Player} from '../services/game-engine.ts';
import type {StandingRow} from '../types/standings.ts';

export type StandingRowInput = {
  player: Player;
  points: number;
  eliminated: boolean;
};

export function assignStandingRanks(ordered: StandingRowInput[]): StandingRow[] {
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