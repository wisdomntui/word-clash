import {
  Reason,
  SessionActionReason,
  type SessionResult,
} from '../lib/game-engine.ts';

export function startingWordErrorMessage(
  reason: Extract<SessionResult, {accepted: false}>['reason'],
): string {
  if (reason === Reason.WORD_NOT_IN_DICTIONARY) {
    return 'That word is not in the dictionary.';
  }

  if (reason === SessionActionReason.ROUND_ALREADY_ACTIVE) {
    return 'A round is already in progress.';
  }

  if (reason === SessionActionReason.MATCH_ALREADY_COMPLETE) {
    return 'This match is already complete.';
  }

  return 'The round could not be started.';
}
