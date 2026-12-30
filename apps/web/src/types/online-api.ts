import type {GameSession, MatchState, RoundState} from '@word-clash/game-engine';

export interface OnlinePlayer {
  id: string;
  displayName: string;
  createdAt: string;
}

export interface GuestAuthResponse {
  player: OnlinePlayer;
  token: string;
}

export type RoomStatus = 'lobby' | 'starting' | 'closed';

export interface RoomMemberDto {
  playerId: string;
  displayName: string;
  isHost: boolean;
  isReady: boolean;
  joinedAt: string;
}

export interface RoomDto {
  code: string;
  status: RoomStatus;
  hostPlayerId: string;
  matchSessionId?: string;
  settings: {
    roundsToPlay: number;
    turnSeconds: number;
  };
  members: RoomMemberDto[];
  updatedAt: string;
}

export const ROUND_OPTIONS = [3, 5, 10] as const;
export const TURN_SECONDS_OPTIONS = [10, 15, 20, 30] as const;

export type RoundsToPlay = (typeof ROUND_OPTIONS)[number];
export type TurnSeconds = (typeof TURN_SECONDS_OPTIONS)[number];

export interface CreateRoomBody {
  roundsToPlay?: RoundsToPlay;
  turnSeconds?: TurnSeconds;
}

export interface UpdateRoomSettingsBody {
  roundsToPlay?: RoundsToPlay;
  turnSeconds?: TurnSeconds;
}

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

export interface SessionResponse {
  sessionId: string;
  session: SessionDto;
}

export interface StartMatchResponse extends SessionResponse {
  room: RoomDto;
}