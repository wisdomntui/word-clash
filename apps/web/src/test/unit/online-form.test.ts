import {describe, expect, it} from 'vitest';
import {ApiError} from '../../services/api-client.ts';
import {
  mapJoinRoomError,
  normalizeRoomCodeInput,
  validateDisplayName,
  validateRoomCode,
} from '../../features/online/utils/online-form.ts';

describe('online-form', () => {
  it('normalizes room codes to uppercase alphanumeric', () => {
    expect(normalizeRoomCodeInput('k7m2px')).toBe('K7M2PX');
    expect(normalizeRoomCodeInput('k7-m2!px12')).toBe('K7M2PX');
  });

  it('validates display names', () => {
    expect(validateDisplayName('  Alex  ')).toBeNull();
    expect(validateDisplayName('   ')).toBe('Enter your name.');
    expect(validateDisplayName('a'.repeat(33))).toMatch(/32/);
  });

  it('validates room code length', () => {
    expect(validateRoomCode('K7M2PX')).toBeNull();
    expect(validateRoomCode('K7M')).toBe('Enter the full room code.');
  });

  it('maps join errors for missing rooms', () => {
    expect(
      mapJoinRoomError(new ApiError(404, 'NOT_FOUND', 'Room missing')),
    ).toBe('Room not found');
    expect(
      mapJoinRoomError(new ApiError(409, 'ROOM_FULL', 'full')),
    ).toBe('This room is full');
  });
});