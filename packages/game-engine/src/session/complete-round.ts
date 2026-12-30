import {
  MatchEndReason,
  MatchStatus,
  RoundStatus,
  SessionActionReason,
} from '../enums.ts';
import {recordRoundResult} from '../match/record-round-result.ts';
import {SessionPhase} from './game-session-types.ts';
import type {GameSession, SessionResult} from './game-session-types.ts';

/** Prevents double `completeRound` on the same session object reference (stale caller bug). */
const recordedRoundBySession = new WeakMap<GameSession, string>();

export function completeRound(session: GameSession): SessionResult {
  if (
    session.phase === SessionPhase.MatchComplete ||
    session.match.status === MatchStatus.Completed
  ) {
    return {
      accepted: false,
      reason: SessionActionReason.MATCH_ALREADY_COMPLETE,
    };
  }

  if (session.phase !== SessionPhase.RoundActive || !session.currentRound) {
    return {
      accepted: false,
      reason: MatchEndReason.ROUND_NOT_COMPLETED,
    };
  }

  if (session.currentRound.status !== RoundStatus.Completed) {
    return {
      accepted: false,
      reason: MatchEndReason.ROUND_NOT_COMPLETED,
    };
  }

  if (!session.activeRoundInstanceId) {
    return {
      accepted: false,
      reason: SessionActionReason.INVALID_SESSION_STATE,
    };
  }

  if (
    session.match.recordedRoundInstanceIds.has(session.activeRoundInstanceId)
  ) {
    return {
      accepted: false,
      reason: MatchEndReason.ROUND_ALREADY_RECORDED,
    };
  }

  if (
    recordedRoundBySession.get(session) === session.activeRoundInstanceId
  ) {
    return {
      accepted: false,
      reason: MatchEndReason.ROUND_ALREADY_RECORDED,
    };
  }

  const recorded = recordRoundResult(session.match, session.currentRound, {
    roundInstanceId: session.activeRoundInstanceId,
  });

  if (!recorded.accepted) {
    return {accepted: false, reason: recorded.reason};
  }

  recordedRoundBySession.set(session, session.activeRoundInstanceId);

  const match = recorded.state;
  const phase =
    match.status === MatchStatus.Completed
      ? SessionPhase.MatchComplete
      : SessionPhase.AwaitingRound;
  const completedRound = session.currentRound;

  return {
    accepted: true,
    session: {
      ...session,
      match,
      phase,
      currentRound: null,
      lastCompletedRound: completedRound,
      activeRoundInstanceId: null,
    },
  };
}