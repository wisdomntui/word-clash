export const ROOM_STATUS_LOBBY = 'lobby';
export const ROOM_STATUS_STARTING = 'starting';
export const ROOM_STATUS_CLOSED = 'closed';

export type RoomStatus =
  | typeof ROOM_STATUS_LOBBY
  | typeof ROOM_STATUS_STARTING
  | typeof ROOM_STATUS_CLOSED;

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