import {
  Reason,
  SessionActionReason,
  type SessionResult,
} from '../../services/game-engine.ts';

type RejectedReason = Extract<SessionResult, {accepted: false}>['reason'];

export function startingWordErrorMessage(reason: RejectedReason): string {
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

export function moveErrorMessage(reason: RejectedReason): string {
  if (reason === Reason.EMPTY_WORD) {
    return 'Enter a word.';
  }

  if (reason === Reason.INVALID_TRANSFORMATION) {
    return 'Change exactly one letter.';
  }

  if (reason === Reason.WORD_ALREADY_USED) {
    return 'That word was already used this round.';
  }

  if (reason === Reason.WORD_NOT_IN_DICTIONARY) {
    return 'That word is not in the dictionary.';
  }

  if (reason === Reason.NOT_YOUR_TURN) {
    return 'It is not this player’s turn.';
  }

  if (reason === Reason.ROUND_COMPLETED) {
    return 'This round is already over.';
  }

  if (reason === SessionActionReason.NO_ACTIVE_ROUND) {
    return 'There is no active round.';
  }

  if (reason === SessionActionReason.MATCH_ALREADY_COMPLETE) {
    return 'This match is already complete.';
  }

  return 'That move could not be played.';
}
