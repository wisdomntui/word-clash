import {
  createGameSession,
  parseDictionary,
  startRound,
} from '@word-clash/game-engine';
import {describe, expect, it} from 'vitest';
import {InvalidStoredSessionError} from '../errors/session-store-errors.ts';
import {
  deserializeGameSession,
  parseStoredSessionState,
  serializeGameSession,
} from '../lib/session-serialization.ts';

const dictionary = parseDictionary('cat\ncot\ncog\ndog\n');

describe('session-serialization', () => {
  it('round-trips a session including Sets', () => {
    let session = createGameSession({
      players: [
        {id: 'p1', name: 'Ada'},
        {id: 'p2', name: 'Tunde'},
      ],
      roundsToPlay: 3,
    });

    const started = startRound(session, 'cat', dictionary);
    expect(started.accepted).toBe(true);
    if (!started.accepted) {
      return;
    }
    session = started.session;

    const json = serializeGameSession(session);
    const restored = deserializeGameSession(json);

    expect(restored.phase).toBe(session.phase);
    expect(restored.currentRound?.currentWord).toBe('cat');
    expect(restored.currentRound?.usedWords).toEqual(session.currentRound?.usedWords);
    expect(restored.match.recordedRoundInstanceIds).toEqual(
      session.match.recordedRoundInstanceIds,
    );
    expect(restored.currentRound?.usedWords.has('cat')).toBe(true);
  });

  it('round-trips through JSON like JSONB storage', () => {
    const session = createGameSession({
      players: [
        {id: 'p1', name: 'Ada'},
        {id: 'p2', name: 'Tunde'},
      ],
      roundsToPlay: 1,
    });
    const json = JSON.parse(
      JSON.stringify(serializeGameSession(session)),
    ) as unknown;
    const restored = parseStoredSessionState(json);
    expect(restored.match.roundsToPlay).toBe(1);
  });

  it('rejects corrupt stored session JSON', () => {
    expect(() => parseStoredSessionState({phase: 'not-a-phase'})).toThrow(
      InvalidStoredSessionError,
    );
  });

  it('parses stored JSON from a plain object', () => {
    const session = createGameSession({
      players: [
        {id: 'a', name: 'A'},
        {id: 'b', name: 'B'},
      ],
      roundsToPlay: 1,
    });
    const serialized = serializeGameSession(session);
    const restored = deserializeGameSession(serialized);
    expect(restored.match.players).toHaveLength(2);
    expect(restored.lastCompletedRound).toBeNull();
  });

  it('defaults missing lastCompletedRound for older stored sessions', () => {
    const session = createGameSession({
      players: [
        {id: 'a', name: 'A'},
        {id: 'b', name: 'B'},
      ],
      roundsToPlay: 1,
    });
    const serialized = serializeGameSession(session);
    const {lastCompletedRound: _ignored, ...legacy} = serialized;
    const restored = parseStoredSessionState(legacy);
    expect(restored.lastCompletedRound).toBeNull();
  });
});