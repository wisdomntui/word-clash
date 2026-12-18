import {MatchStatus} from '../enums.ts';
import type {Player, PlayerId} from '../game-types.ts';

export interface MatchState {
  players: Player[];
  scores: Record<PlayerId, number>;
  roundsToPlay: number;
  roundsPlayed: number;
  status: MatchStatus;
  winnerId: PlayerId | null;
  suddenDeath: boolean;
  recordedRoundInstanceIds: ReadonlySet<string>;
}
