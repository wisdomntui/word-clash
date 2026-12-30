import {createRound} from '../create-round.ts';
import type {WordDictionary} from '../dictionary.ts';
import {MatchStatus, SessionActionReason} from '../enums.ts';
import {SessionPhase} from './game-session-types.ts';
import type {GameSession, SessionResult} from './game-session-types.ts';

export function startRound(
  session: GameSession,
  startingWord: string,
  dictionary: WordDictionary,
): SessionResult {
  if (session.phase === SessionPhase.MatchComplete) {
    return {
      accepted: false,
      reason: SessionActionReason.MATCH_ALREADY_COMPLETE,
    };
  }

  if (session.match.status === MatchStatus.Completed) {
    return {
      accepted: false,
      reason: SessionActionReason.MATCH_ALREADY_COMPLETE,
    };
  }

  if (session.phase === SessionPhase.RoundActive || session.currentRound) {
    return {
      accepted: false,
      reason: SessionActionReason.ROUND_ALREADY_ACTIVE,
    };
  }

  const roundInstanceId = `round-${session.nextRoundInstanceSequence}`;
  const currentRound = createRound({
    players: session.match.players,
    startingWord,
    dictionary,
  });

  return {
    accepted: true,
    session: {
      ...session,
      phase: SessionPhase.RoundActive,
      currentRound,
      lastCompletedRound: null,
      activeRoundInstanceId: roundInstanceId,
      nextRoundInstanceSequence: session.nextRoundInstanceSequence + 1,
    },
  };
}
