import {ApiError} from '../../../services/api-client.ts';

export const ROOM_CODE_LENGTH = 6;

export function normalizeRoomCodeInput(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, ROOM_CODE_LENGTH);
}

export function validateDisplayName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return 'Enter your name.';
  }
  if (trimmed.length > 32) {
    return 'Name must be at most 32 characters.';
  }
  return null;
}

export function validateRoomCode(code: string): string | null {
  const normalized = normalizeRoomCodeInput(code);
  if (normalized.length < ROOM_CODE_LENGTH) {
    return 'Enter the full room code.';
  }
  return null;
}

export function mapJoinRoomError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) {
      return 'Room not found';
    }
    if (error.code === 'ROOM_FULL') {
      return 'This room is full';
    }
    if (error.code === 'ROOM_ALREADY_STARTED') {
      return 'This match has already started';
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Could not join the room';
}

export function mapCreateRoomError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Could not create the room';
}