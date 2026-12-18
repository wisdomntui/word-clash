import {describe, expect, it} from 'vitest';
import {createMatch} from '../match/create-match.ts';
import {recordRoundResult} from '../match/record-round-result.ts';
import type {RoundState} from '../game-types.ts';
import {
  MatchEndReason,
  MatchStatus,
  RoundEndReason,
  RoundStatus,
} from '../index.ts';

const players = [
  {id: 'p1', name: 'Ada'},
  {id: 'p2', name: 'Tunde'},
  {id: 'p3', name: 'Maya'},
];

function completedRound(
  winnerId: string | null,
  eliminatedPlayerOrder: string[],
  endReason: RoundEndReason | null,
): RoundState {
  return {
    players,
    currentWord: 'cat',
    usedWords: new Set(['cat']),
    eliminatedPlayerIds: new Set(eliminatedPlayerOrder),
    eliminatedPlayerOrder,
    activePlayerIndex: 0,
    status: RoundStatus.Completed,
    winnerId,
    endReason,
  };
}

describe('recordRoundResult', () => {
  it('records a round and keeps the match active when rounds remain', () => {
    const match = createMatch({players, roundsToPlay: 2});
    const round = completedRound('p1', ['p2', 'p3'], RoundEndReason.Winner);

    const result = recordRoundResult(match, round, {roundInstanceId: 'round-1'});

    expect(result.accepted).toBe(true);

    if (!result.accepted) return;

    expect(result.state.roundsPlayed).toBe(1);
    expect(result.state.scores).toEqual({
      p1: 3,
      p2: 0,
      p3: 1,
    });
    expect(result.state.status).toBe(MatchStatus.Active);
  });

  it('declares the highest scorer the match winner after scheduled rounds', () => {
    const match = createMatch({players, roundsToPlay: 1});
    const round = completedRound('p1', ['p2', 'p3'], RoundEndReason.Winner);

    const result = recordRoundResult(match, round, {roundInstanceId: 'round-1'});

    expect(result.accepted).toBe(true);

    if (!result.accepted) return;

    expect(result.state.status).toBe(MatchStatus.Completed);
    expect(result.state.winnerId).toBe('p1');
  });

  it('starts sudden death when the top scores are tied', () => {
    const match = {
      ...createMatch({players, roundsToPlay: 1}),
      scores: {p1: 3, p2: 0, p3: 3},
    };
    const round = completedRound(null, [], RoundEndReason.Stalemate);

    const result = recordRoundResult(match, round, {roundInstanceId: 'round-1'});

    expect(result.accepted).toBe(true);

    if (!result.accepted) return;

    expect(result.state.suddenDeath).toBe(true);
    expect(result.state.status).toBe(MatchStatus.Active);
    expect(result.state.winnerId).toBeNull();
  });

  it('enters sudden death when scheduled rounds end in a top-score tie', () => {
    const match = {
      ...createMatch({players, roundsToPlay: 2}),
      roundsPlayed: 1,
      scores: {p1: 3, p2: 3, p3: 0},
    };
    const round = completedRound(null, [], RoundEndReason.Stalemate);

    const result = recordRoundResult(match, round, {roundInstanceId: 'round-1'});

    expect(result.accepted).toBe(true);

    if (!result.accepted) return;

    expect(result.state.suddenDeath).toBe(true);
    expect(result.state.status).toBe(MatchStatus.Active);
    expect(result.state.winnerId).toBeNull();
    expect(result.state.scores).toEqual({p1: 3, p2: 3, p3: 0});
  });

  it('declares the sudden-death round winner the match winner', () => {
    const match = {
      ...createMatch({players, roundsToPlay: 1}),
      suddenDeath: true,
    };
    const round = completedRound('p2', ['p1', 'p3'], RoundEndReason.Winner);

    const result = recordRoundResult(match, round, {roundInstanceId: 'round-1'});

    expect(result.accepted).toBe(true);

    if (!result.accepted) return;

    expect(result.state.status).toBe(MatchStatus.Completed);
    expect(result.state.winnerId).toBe('p2');
  });

  it('keeps sudden death active after a stalemate', () => {
    const match = {
      ...createMatch({players, roundsToPlay: 1}),
      suddenDeath: true,
    };
    const round = completedRound(null, [], RoundEndReason.Stalemate);

    const result = recordRoundResult(match, round, {roundInstanceId: 'round-1'});

    expect(result.accepted).toBe(true);

    if (!result.accepted) return;

    expect(result.state.status).toBe(MatchStatus.Active);
    expect(result.state.suddenDeath).toBe(true);
    expect(result.state.winnerId).toBeNull();
  });

  it('rejects an incomplete round', () => {
    const match = createMatch({players, roundsToPlay: 1});
    const round: RoundState = {
      ...completedRound(null, [], RoundEndReason.Stalemate),
      status: RoundStatus.Active,
      endReason: null,
    };

    const result = recordRoundResult(match, round, {roundInstanceId: 'round-1'});

    expect(result).toEqual({
      accepted: false,
      reason: MatchEndReason.ROUND_NOT_COMPLETED,
    });
  });

  it('rejects a round with a different player list', () => {
    const match = createMatch({players, roundsToPlay: 1});
    const round = completedRound('p1', ['p2'], RoundEndReason.Winner);

    const result = recordRoundResult(
      match,
      {
        ...round,
        players: [
          {id: 'p1', name: 'Ada'},
          {id: 'p2', name: 'Tunde'},
        ],
      },
      {roundInstanceId: 'round-1'},
    );

    expect(result).toEqual({
      accepted: false,
      reason: MatchEndReason.PLAYER_MISMATCH,
    });
  });

  it('rejects results after the match has completed', () => {
    const match = {
      ...createMatch({players, roundsToPlay: 1}),
      status: MatchStatus.Completed,
      winnerId: 'p1',
    };
    const round = completedRound('p1', ['p2'], RoundEndReason.Winner);

    const result = recordRoundResult(match, round, {roundInstanceId: 'round-1'});

    expect(result).toEqual({
      accepted: false,
      reason: MatchEndReason.MATCH_COMPLETED,
    });
  });

  it('rejects recording the same round instance twice', () => {
    const match = createMatch({players, roundsToPlay: 2});
    const round = completedRound('p1', ['p2', 'p3'], RoundEndReason.Winner);

    const first = recordRoundResult(match, round, {roundInstanceId: 'round-1'});
    expect(first.accepted).toBe(true);
    if (!first.accepted) return;

    const duplicate = recordRoundResult(first.state, round, {
      roundInstanceId: 'round-1',
    });

    expect(duplicate).toEqual({
      accepted: false,
      reason: MatchEndReason.ROUND_ALREADY_RECORDED,
    });
    expect(first.state.roundsPlayed).toBe(1);
  });
});
