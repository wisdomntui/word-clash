import {describe, expect, it} from 'vitest';
import {
  MatchStatus,
  RoundEndReason,
  RoundStatus,
  SessionPhase,
} from '../../services/game-engine.ts';
import {onlineMatchPathForSession} from '../../features/online/utils/match-routes.ts';
import type {RoundDto, SessionDto} from '../../types/online-api.ts';

function session(overrides: Partial<SessionDto> = {}): SessionDto {
  return {
    match: {
      players: [{id: 'p1', name: 'Player 1'}],
      scores: {p1: 0},
      roundsToPlay: 5,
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
    ...overrides,
  };
}

function completedRound(): RoundDto {
  return {
    players: [{id: 'p1', name: 'Player 1'}],
    currentWord: 'cat',
    usedWords: ['cat'],
    eliminatedPlayerIds: [],
    activePlayerIndex: 0,
    status: RoundStatus.Completed,
    winnerId: 'p1',
    endReason: RoundEndReason.Winner,
    eliminatedPlayerOrder: [],
  };
}

function activeRound(): RoundDto {
  return {
    ...completedRound(),
    status: RoundStatus.Active,
    winnerId: null,
    endReason: null,
  };
}

describe('onlineMatchPathForSession', () => {
  it('sends awaiting round without completion to start word', () => {
    expect(onlineMatchPathForSession(session(), null)).toBe('/online/start-word');
  });

  it('sends awaiting round after a completed round to round result', () => {
    const round = completedRound();
    expect(
      onlineMatchPathForSession(
        session({phase: SessionPhase.AwaitingRound}),
        round,
      ),
    ).toBe('/online/round-result');
  });

  it('sends active round to play', () => {
    const round = activeRound();
    expect(
      onlineMatchPathForSession(
        session({
          phase: SessionPhase.RoundActive,
          currentRound: round,
          activeRoundInstanceId: 'round-1',
        }),
        null,
      ),
    ).toBe('/online/play');
  });

  it('sends match complete with last round to round result', () => {
    expect(
      onlineMatchPathForSession(
        session({phase: SessionPhase.MatchComplete}),
        completedRound(),
      ),
    ).toBe('/online/round-result');
  });

  it('sends match complete without last round to match result', () => {
    expect(
      onlineMatchPathForSession(
        session({phase: SessionPhase.MatchComplete}),
        null,
      ),
    ).toBe('/online/match-result');
  });

  it('falls back to start word when round active but round missing', () => {
    expect(
      onlineMatchPathForSession(
        session({phase: SessionPhase.RoundActive, currentRound: null}),
        null,
      ),
    ).toBe('/online/start-word');
  });

  it('prefers server lastCompletedRound when client cache is empty', () => {
    const round = completedRound();
    expect(
      onlineMatchPathForSession(
        session({
          phase: SessionPhase.AwaitingRound,
          lastCompletedRound: round,
        }),
        null,
      ),
    ).toBe('/online/round-result');
  });
});