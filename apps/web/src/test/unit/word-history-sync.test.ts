import {describe, expect, it} from 'vitest';
import {RoundStatus} from '../../services/game-engine.ts';
import {
  mergeHistoryEntry,
  reconcileWordHistory,
} from '../../features/online/utils/word-history-sync.ts';
import type {RoundDto} from '../../types/online-api.ts';

function round(usedWords: string[]): RoundDto {
  return {
    players: [
      {id: 'p1', name: 'Player 1'},
      {id: 'p2', name: 'Player 2'},
    ],
    currentWord: usedWords[usedWords.length - 1] ?? '',
    usedWords,
    eliminatedPlayerIds: [],
    activePlayerIndex: 0,
    status: RoundStatus.Active,
    winnerId: null,
    endReason: null,
    eliminatedPlayerOrder: [],
  };
}

describe('reconcileWordHistory', () => {
  it('extends the prefix when usedWords grows on poll', () => {
    const existing = [
      {
        word: 'cat',
        playerId: null,
        playerName: null,
        playedAtMs: 1,
      },
    ];
    const next = reconcileWordHistory(existing, round(['cat', 'cot']));
    expect(next).toHaveLength(2);
    expect(next[0]?.word).toBe('cat');
    expect(next[1]?.word).toBe('cot');
    expect(next[1]?.playerId).toBeNull();
  });
});

describe('mergeHistoryEntry', () => {
  it('enriches a poll-reconciled tail with player metadata', () => {
    const reconciled = reconcileWordHistory(
      [{word: 'cat', playerId: null, playerName: null, playedAtMs: 1}],
      round(['cat', 'cot']),
    );
    const merged = mergeHistoryEntry(reconciled, {
      word: 'cot',
      playerId: 'p1',
      playerName: 'Player 1',
      playedAtMs: 99,
    });
    expect(merged[1]?.playerId).toBe('p1');
    expect(merged[1]?.playerName).toBe('Player 1');
  });

  it('appends when the word is not present', () => {
    const merged = mergeHistoryEntry([], {
      word: 'cat',
      playerId: 'p1',
      playerName: 'Player 1',
      playedAtMs: 1,
    });
    expect(merged).toHaveLength(1);
    expect(merged[0]?.playerId).toBe('p1');
  });
});