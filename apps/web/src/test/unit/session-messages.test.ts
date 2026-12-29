import {describe, expect, it} from 'vitest';
import {Reason, SessionActionReason} from '../../services/game-engine.ts';
import {
  moveErrorMessage,
  startingWordErrorMessage,
} from '../../features/gameplay/session-messages.ts';

describe('startingWordErrorMessage', () => {
  it('maps known rejection reasons to copy', () => {
    expect(startingWordErrorMessage(Reason.WORD_NOT_IN_DICTIONARY)).toBe(
      'That word is not in the dictionary.',
    );
    expect(
      startingWordErrorMessage(SessionActionReason.ROUND_ALREADY_ACTIVE),
    ).toBe('A round is already in progress.');
    expect(
      startingWordErrorMessage(SessionActionReason.MATCH_ALREADY_COMPLETE),
    ).toBe('This match is already complete.');
  });

  it('falls back for unknown reasons', () => {
    expect(startingWordErrorMessage('Unexpected' as never)).toBe(
      'The round could not be started.',
    );
  });
});

describe('moveErrorMessage', () => {
  it('maps move validation and session reasons to copy', () => {
    expect(moveErrorMessage(Reason.EMPTY_WORD)).toBe('Enter a word.');
    expect(moveErrorMessage(Reason.INVALID_TRANSFORMATION)).toBe(
      'Change exactly one letter.',
    );
    expect(moveErrorMessage(Reason.WORD_ALREADY_USED)).toBe(
      'That word was already used this round.',
    );
    expect(moveErrorMessage(Reason.WORD_NOT_IN_DICTIONARY)).toBe(
      'That word is not in the dictionary.',
    );
    expect(moveErrorMessage(Reason.NOT_YOUR_TURN)).toBe(
      'It is not this player’s turn.',
    );
    expect(moveErrorMessage(Reason.ROUND_COMPLETED)).toBe(
      'This round is already over.',
    );
    expect(moveErrorMessage(SessionActionReason.NO_ACTIVE_ROUND)).toBe(
      'There is no active round.',
    );
    expect(moveErrorMessage(SessionActionReason.MATCH_ALREADY_COMPLETE)).toBe(
      'This match is already complete.',
    );
  });

  it('falls back for unknown reasons', () => {
    expect(moveErrorMessage('Unexpected' as never)).toBe(
      'That move could not be played.',
    );
  });
});