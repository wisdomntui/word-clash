import {ApiError} from '../../../services/api-client.ts';
import type {RoomDto, RoomMemberDto} from '../../../types/online-api.ts';

export function sortLobbyMembers(members: RoomMemberDto[]): RoomMemberDto[] {
  return [...members].sort(
    (a, b) =>
      new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime(),
  );
}

export function canHostStartRoom(room: RoomDto): boolean {
  return (
    room.status === 'lobby' &&
    room.members.length >= 2 &&
    room.members.every((member) => member.isReady)
  );
}

export function mapStartRoomError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'NOT_ALL_READY') {
      return 'Everyone must be ready before you start.';
    }
    if (error.code === 'NOT_ENOUGH_PLAYERS') {
      return 'At least 2 players are required to start.';
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Could not start the match';
}

export function mapLobbyLoadError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) {
      return 'This room is no longer available.';
    }
    if (error.status === 403) {
      return 'You are not in this room.';
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Could not load the lobby';
}