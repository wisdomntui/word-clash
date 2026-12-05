import type {RoundEndReason, RoundStatus} from './enums.ts';

export interface Player {
  id: string;
  name: string;
}

export type PlayerId = Player['id'];

export interface RoundState {
  players: Player[];
  currentWord: string;
  usedWords: ReadonlySet<string>;
  eliminatedPlayerIds: ReadonlySet<PlayerId>;
  activePlayerIndex: number;
  status: RoundStatus;
  winnerId: PlayerId | null;
  endReason: RoundEndReason | null;
  eliminatedPlayerOrder: PlayerId[];
}
