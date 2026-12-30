import {act, renderHook, waitFor} from '@testing-library/react';
import type {ReactNode} from 'react';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {
  ONLINE_MATCH_STORAGE_KEY,
  readStoredOnlineMatch,
} from '../../config/online-match.ts';
import {OnlineMatchProvider} from '../../context/OnlineMatchProvider.tsx';
import {useOnlineMatch} from '../../hooks/useOnlineMatch.ts';
import {MatchStatus, SessionPhase} from '../../services/game-engine.ts';
import type {OnlineApi} from '../../services/online-api.ts';

const mockPlayer = {
  id: 'player-1',
  displayName: 'Test Player',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const mockSession = {
  match: {
    players: [
      {id: 'player-1', name: 'Test Player'},
      {id: 'player-2', name: 'Guest'},
    ],
    scores: {p1: 0, p2: 0},
    roundsToPlay: 3,
    roundsPlayed: 0,
    status: MatchStatus.Active,
    winnerId: null,
    suddenDeath: false,
    recordedRoundInstanceIds: [],
  },
  phase: SessionPhase.AwaitingRound,
  currentRound: null,
  lastCompletedRound: null,
  activeRoundInstanceId: null,
  nextRoundInstanceSequence: 1,
};

const mockApi: OnlineApi = {
  createGuest: vi.fn(),
  getMe: vi.fn(),
  createRoom: vi.fn(),
  joinRoom: vi.fn(),
  getRoom: vi.fn().mockResolvedValue({
    room: {
      code: 'ABCDEF',
      status: 'starting',
      hostPlayerId: 'player-1',
      matchSessionId: 'session-1',
      settings: {roundsToPlay: 3, turnSeconds: 15},
      members: [
        {
          playerId: 'player-1',
          displayName: 'Test Player',
          isHost: true,
          isReady: true,
          joinedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      updatedAt: '2026-01-01T00:00:00.000Z',
    },
  }),
  updateRoomSettings: vi.fn(),
  setRoomReady: vi.fn(),
  leaveRoom: vi.fn(),
  startRoom: vi.fn(),
  getSession: vi.fn().mockResolvedValue({
    sessionId: 'session-1',
    session: mockSession,
  }),
  startRound: vi.fn(),
  submitMove: vi.fn(),
  expireTurn: vi.fn(),
  completeRound: vi.fn(),
};

vi.mock('../../hooks/useOnlinePlayer.ts', () => ({
  useOnlinePlayer: () => ({
    api: mockApi,
    player: mockPlayer,
    token: 'token',
    status: 'authenticated' as const,
    restoreError: null,
    retrySessionRestore: vi.fn(),
    signInAsGuest: vi.fn(),
    ensureGuest: vi.fn(),
    signOut: vi.fn(),
  }),
}));

function wrapper({children}: {children: ReactNode}) {
  return <OnlineMatchProvider>{children}</OnlineMatchProvider>;
}

describe('OnlineMatchProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('bootstraps from room code and persists match context', async () => {
    const {result} = renderHook(() => useOnlineMatch(), {wrapper});

    await act(async () => {
      await result.current.bootstrapFromRoomCode('abcdef');
    });

    await waitFor(() => {
      expect(result.current.bootstrapStatus).toBe('ready');
    });

    expect(result.current.roomCode).toBe('ABCDEF');
    expect(result.current.sessionId).toBe('session-1');
    expect(result.current.session?.phase).toBe(SessionPhase.AwaitingRound);
    expect(readStoredOnlineMatch()).toEqual({
      roomCode: 'ABCDEF',
      sessionId: 'session-1',
    });
    expect(localStorage.getItem(ONLINE_MATCH_STORAGE_KEY)).toBeTruthy();
    expect(mockApi.getRoom).toHaveBeenCalledWith('ABCDEF');
    expect(mockApi.getSession).toHaveBeenCalledWith('session-1');
  });
});