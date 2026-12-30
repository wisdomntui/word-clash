import {describe, expect, it} from 'vitest';
import {createWordDictionary} from '../dictionary.ts';
import {
  MatchEndReason,
  MatchStatus,
  RoundStatus,
  SessionActionReason,
} from '../enums.ts';
import {completeRound} from '../session/complete-round.ts';
import {createGameSession} from '../session/create-game-session.ts';
import {SessionPhase} from '../session/game-session-types.ts';
import {expireSessionTurn, submitSessionMove} from '../session/round-actions.ts';
import {startRound} from '../session/start-round.ts';

const players = [
  {id: 'p1', name: 'Ada'},
  {id: 'p2', name: 'Tunde'},
];

const dictionary = createWordDictionary(['cat', 'cot', 'cut', 'dot']);

function sessionReadyToComplete() {
  let session = createGameSession({players, roundsToPlay: 1});
  const started = startRound(session, 'cat', dictionary);
  expect(started.accepted).toBe(true);
  if (!started.accepted) return null;

  session = started.session;
  const timedOut = expireSessionTurn(session, dictionary);
  expect(timedOut.accepted).toBe(true);
  if (!timedOut.accepted) return null;

  return timedOut.session;
}

describe('createGameSession', () => {
  it('starts awaiting the first round', () => {
    const session = createGameSession({players, roundsToPlay: 1});

    expect(session.phase).toBe(SessionPhase.AwaitingRound);
    expect(session.currentRound).toBeNull();
    expect(session.match.roundsPlayed).toBe(0);
  });
});

describe('startRound', () => {
  it('creates a round with the match player list', () => {
    const session = createGameSession({players, roundsToPlay: 1});
    const result = startRound(session, 'cat', dictionary);

    expect(result.accepted).toBe(true);
    if (!result.accepted) return;

    expect(result.session.phase).toBe(SessionPhase.RoundActive);
    expect(result.session.currentRound?.currentWord).toBe('cat');
    expect(result.session.currentRound?.players).toEqual(players);
  });

  it('rejects starting a round while one is active', () => {
    const started = startRound(
      createGameSession({players, roundsToPlay: 1}),
      'cat',
      dictionary,
    );
    expect(started.accepted).toBe(true);
    if (!started.accepted) return;

    expect(startRound(started.session, 'cot', dictionary)).toEqual({
      accepted: false,
      reason: SessionActionReason.ROUND_ALREADY_ACTIVE,
    });
  });
});

describe('submitSessionMove', () => {
  it('applies a valid move to the active round', () => {
    const started = startRound(
      createGameSession({players, roundsToPlay: 1}),
      'cat',
      dictionary,
    );
    expect(started.accepted).toBe(true);
    if (!started.accepted) return;

    const moved = submitSessionMove(started.session, 'p1', 'cot', dictionary);
    expect(moved.accepted).toBe(true);
    if (!moved.accepted) return;

    expect(moved.session.currentRound?.currentWord).toBe('cot');
    expect(moved.session.currentRound?.activePlayerIndex).toBe(1);
  });
});

describe('completeRound', () => {
  it('records a finished round and completes a single-round match', () => {
    const session = sessionReadyToComplete();
    if (!session) return;

    expect(session.currentRound?.status).toBe(RoundStatus.Completed);

    const finished = completeRound(session);
    expect(finished.accepted).toBe(true);
    if (!finished.accepted) return;

    expect(finished.session.phase).toBe(SessionPhase.MatchComplete);
    expect(finished.session.match.status).toBe(MatchStatus.Completed);
    expect(finished.session.match.winnerId).toBe('p2');
    expect(finished.session.currentRound).toBeNull();
    expect(finished.session.lastCompletedRound?.status).toBe(
      RoundStatus.Completed,
    );
    expect(finished.session.lastCompletedRound?.winnerId).toBe('p2');
  });

  it('rejects completing after the match is already finished', () => {
    const session = sessionReadyToComplete();
    if (!session) return;

    const finished = completeRound(session);
    expect(finished.accepted).toBe(true);
    if (!finished.accepted) return;

    expect(completeRound(finished.session)).toEqual({
      accepted: false,
      reason: SessionActionReason.MATCH_ALREADY_COMPLETE,
    });
  });

  it('rejects when the round instance is already on the match', () => {
    const session = sessionReadyToComplete();
    if (!session) return;

    const instanceId = session.activeRoundInstanceId;
    expect(instanceId).toBeTruthy();
    if (!instanceId) return;

    const syncedMatch = {
      ...session.match,
      recordedRoundInstanceIds: new Set([instanceId]),
    };

    expect(
      completeRound({
        ...session,
        match: syncedMatch,
      }),
    ).toEqual({
      accepted: false,
      reason: MatchEndReason.ROUND_ALREADY_RECORDED,
    });
  });

  it('rejects completing the same session object twice (stale reference)', () => {
    const session = sessionReadyToComplete();
    if (!session) return;

    const finished = completeRound(session);
    expect(finished.accepted).toBe(true);
    if (!finished.accepted) return;

    expect(completeRound(session)).toEqual({
      accepted: false,
      reason: MatchEndReason.ROUND_ALREADY_RECORDED,
    });
    expect(finished.session.match.roundsPlayed).toBe(1);
    expect(finished.session.match.scores.p2).toBe(3);
  });

  it('rejects completing a round that is still active', () => {
    const started = startRound(
      createGameSession({players, roundsToPlay: 1}),
      'cat',
      dictionary,
    );
    expect(started.accepted).toBe(true);
    if (!started.accepted) return;

    expect(completeRound(started.session)).toEqual({
      accepted: false,
      reason: MatchEndReason.ROUND_NOT_COMPLETED,
    });
  });
});

describe('multi-round session', () => {
  it('plays two scheduled rounds before completing the match', () => {
    let session = createGameSession({players, roundsToPlay: 2});

    const roundOneStart = startRound(session, 'cat', dictionary);
    expect(roundOneStart.accepted).toBe(true);
    if (!roundOneStart.accepted) return;
    session = roundOneStart.session;

    const roundOneEnd = expireSessionTurn(session, dictionary);
    expect(roundOneEnd.accepted).toBe(true);
    if (!roundOneEnd.accepted) return;
    session = roundOneEnd.session;

    const roundOneComplete = completeRound(session);
    expect(roundOneComplete.accepted).toBe(true);
    if (!roundOneComplete.accepted) return;
    session = roundOneComplete.session;

    expect(session.phase).toBe(SessionPhase.AwaitingRound);
    expect(session.match.roundsPlayed).toBe(1);
    expect(session.match.status).toBe(MatchStatus.Active);

    const roundTwoStart = startRound(session, 'cat', dictionary);
    expect(roundTwoStart.accepted).toBe(true);
    if (!roundTwoStart.accepted) return;
    session = roundTwoStart.session;

    const roundTwoEnd = expireSessionTurn(session, dictionary);
    expect(roundTwoEnd.accepted).toBe(true);
    if (!roundTwoEnd.accepted) return;
    session = roundTwoEnd.session;

    const roundTwoComplete = completeRound(session);
    expect(roundTwoComplete.accepted).toBe(true);
    if (!roundTwoComplete.accepted) return;

    expect(roundTwoComplete.session.phase).toBe(SessionPhase.MatchComplete);
    expect(roundTwoComplete.session.match.roundsPlayed).toBe(2);
  });
});

describe('session sudden death flow', () => {
  it('allows another round after entering sudden death', () => {
    const session = createGameSession({players, roundsToPlay: 1});
    const awaitingSuddenDeath = {
      ...session,
      match: {
        ...session.match,
        suddenDeath: true,
        roundsPlayed: 1,
        scores: {p1: 3, p2: 3},
      },
      phase: SessionPhase.AwaitingRound,
      currentRound: null,
    };

    const result = startRound(awaitingSuddenDeath, 'cat', dictionary);
    expect(result.accepted).toBe(true);
  });
});