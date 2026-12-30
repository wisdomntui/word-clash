import {
  Reason,
  SessionActionReason,
} from '../../../services/game-engine.ts';
import {
  moveErrorMessage,
  startingWordErrorMessage,
} from '../../gameplay/session-messages.ts';
import {ApiError} from '../../../services/api-client.ts';

const MATCH_END_REASONS = [
  'Match Completed',
  'Round Not Completed',
  'Round Already Recorded',
  'Player Mismatch',
] as const;

const REJECTED_REASONS = new Set<string>([
  ...Object.values(Reason),
  ...Object.values(SessionActionReason),
  ...MATCH_END_REASONS,
]);

function asRejectedReason(message: string) {
  if (!REJECTED_REASONS.has(message)) {
    return null;
  }
  return message as Parameters<typeof moveErrorMessage>[0];
}

export function mapStartRoundApiError(error: unknown): string {
  if (error instanceof ApiError) {
    const reason = asRejectedReason(error.message);
    if (reason) {
      return startingWordErrorMessage(reason);
    }
    if (error.status === 403) {
      return 'Only the host can start a round.';
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'The round could not be started.';
}

export function mapMoveApiError(error: unknown): string {
  if (error instanceof ApiError) {
    const reason = asRejectedReason(error.message);
    if (reason) {
      return moveErrorMessage(reason);
    }
    if (error.status === 403) {
      return 'You cannot perform that action.';
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'That move could not be played.';
}

export function mapCompleteRoundApiError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 409 && error.code === 'SESSION_CONFLICT') {
      return 'This round was already recorded.';
    }
    const reason = asRejectedReason(error.message);
    if (reason) {
      return moveErrorMessage(reason);
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'The round could not be finished.';
}

export function mapSessionPollError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Could not refresh the match.';
}