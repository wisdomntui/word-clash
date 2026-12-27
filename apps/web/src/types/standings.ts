import type {Player} from '../services/game-engine.ts';

export type StandingRow = {
  player: Player;
  rank: number;
  points: number;
  eliminated: boolean;
};