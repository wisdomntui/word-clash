import {describe, expect, it} from 'vitest';
import {
  MatchStatus,
  RoundEndReason,
  RoundStatus,
} from '../../services/game-engine.ts';
import {
  matchDtoToMatchState,
  roundDtoToRoundState,
} from '../../features/online/utils/round-dto.ts';
import type {MatchDto, RoundDto} from '../../types/online-api.ts';

describe('round-dto adapters', () => {
  it('converts round DTO sets for engine helpers', () => {
    const round: RoundDto = {
      players: [{id: 'p1', name: 'Ada'}],
      currentWord: 'cat',
      usedWords: ['cat'],
      eliminatedPlayerIds: ['p2'],
      activePlayerIndex: 0,
      status: RoundStatus.Completed,
      winnerId: 'p1',
      endReason: RoundEndReason.Winner,
      eliminatedPlayerOrder: ['p2'],
    };

    const state = roundDtoToRoundState(round);
    expect(state.usedWords.has('cat')).toBe(true);
    expect(state.eliminatedPlayerIds.has('p2')).toBe(true);
  });

  it('converts match DTO recorded round ids', () => {
    const match: MatchDto = {
      players: [{id: 'p1', name: 'Ada'}],
      scores: {p1: 3},
      roundsToPlay: 3,
      roundsPlayed: 1,
      status: MatchStatus.Active,
      winnerId: null,
      suddenDeath: false,
      recordedRoundInstanceIds: ['round-1'],
    };

    const state = matchDtoToMatchState(match);
    expect(state.recordedRoundInstanceIds.has('round-1')).toBe(true);
  });
});