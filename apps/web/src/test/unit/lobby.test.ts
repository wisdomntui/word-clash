import {describe, expect, it} from 'vitest';
import {
  canHostStartRoom,
  sortLobbyMembers,
} from '../../features/online/utils/lobby.ts';
import type {RoomDto, RoomMemberDto} from '../../types/online-api.ts';

function member(
  overrides: Partial<RoomMemberDto> & Pick<RoomMemberDto, 'playerId'>,
): RoomMemberDto {
  return {
    displayName: 'Player',
    isHost: false,
    isReady: false,
    joinedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function room(overrides: Partial<RoomDto> = {}): RoomDto {
  return {
    code: 'ABCDEF',
    status: 'lobby',
    hostPlayerId: 'host',
    settings: {roundsToPlay: 5, turnSeconds: 15},
    members: [],
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('lobby utils', () => {
  it('sorts members by join time', () => {
    const sorted = sortLobbyMembers([
      member({
        playerId: 'b',
        joinedAt: '2026-01-02T00:00:00.000Z',
      }),
      member({
        playerId: 'a',
        joinedAt: '2026-01-01T00:00:00.000Z',
      }),
    ]);
    expect(sorted.map((m) => m.playerId)).toEqual(['a', 'b']);
  });

  it('allows start only when everyone is ready and count >= 2', () => {
    expect(
      canHostStartRoom(
        room({
          members: [
            member({playerId: 'a', isReady: true}),
            member({playerId: 'b', isReady: true}),
          ],
        }),
      ),
    ).toBe(true);
    expect(
      canHostStartRoom(
        room({
          members: [member({playerId: 'a', isReady: true})],
        }),
      ),
    ).toBe(false);
    expect(
      canHostStartRoom(
        room({
          members: [
            member({playerId: 'a', isReady: true}),
            member({playerId: 'b', isReady: false}),
          ],
        }),
      ),
    ).toBe(false);
  });
});