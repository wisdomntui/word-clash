import {describe, expect, it} from 'vitest';
import {
  generateRoomCode,
  normalizeRoomCode,
  ROOM_CODE_LENGTH,
} from '../lib/room-code.ts';

describe('room code helpers', () => {
  it('generates fixed-length uppercase codes', () => {
    const code = generateRoomCode();
    expect(code).toHaveLength(ROOM_CODE_LENGTH);
    expect(code).toMatch(/^[A-Z2-9]+$/);
    expect(code).not.toMatch(/[01IO]/);
  });

  it('normalizes join codes', () => {
    expect(normalizeRoomCode(' ab12cd ')).toBe('AB12CD');
  });
});