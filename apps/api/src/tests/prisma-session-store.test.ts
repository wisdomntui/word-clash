import {
  createGameSession,
  startRound,
  submitSessionMove,
} from '@word-clash/game-engine';
import {parseDictionary} from '@word-clash/game-engine';
import {randomUUID} from 'node:crypto';
import {beforeEach, describe, expect, it} from 'vitest';
import {ConcurrentSessionUpdateError} from '../errors/session-store-errors.ts';
import {getProductionDictionary} from '../dictionary.ts';
import {MatchEventType} from '../services/match-event-types.ts';
import {PrismaSessionStore} from '../services/prisma-session-store.ts';
import {
  getTestPrisma,
  getTestSessionStore,
  resetTestDatabase,
} from '../test/test-database.ts';

const dictionary = parseDictionary('cat\ncot\ncog\ndog\n');

describe('PrismaSessionStore', () => {
  beforeEach(async () => {
    await resetTestDatabase();
  });

  it('persists and reloads a session after a simulated restart', async () => {
    const sessionId = randomUUID();
    const {manifest} = getProductionDictionary();
    let session = createGameSession({
      players: [
        {id: 'p1', name: 'Ada'},
        {id: 'p2', name: 'Tunde'},
      ],
      roundsToPlay: 1,
    });

    const storeA = getTestSessionStore();
    await storeA.create(
      sessionId,
      {
        dictionaryId: manifest.id,
        dictionaryVersion: manifest.version,
        session,
      },
      {
        type: MatchEventType.SessionCreated,
        payload: {roundsToPlay: 1},
      },
    );

    const started = startRound(session, 'cat', dictionary);
    expect(started.accepted).toBe(true);
    if (!started.accepted) {
      return;
    }
    session = started.session;

    const moved = submitSessionMove(session, 'p1', 'cot', dictionary);
    expect(moved.accepted).toBe(true);
    if (!moved.accepted) {
      return;
    }
    session = moved.session;

    const afterStart = await storeA.get(sessionId);
    expect(afterStart).toBeDefined();
    if (!afterStart) {
      return;
    }

    await storeA.save(
      sessionId,
      session,
      {
        type: MatchEventType.MoveAccepted,
        roundInstanceId: session.activeRoundInstanceId,
        payload: {playerId: 'p1', word: 'cot'},
      },
      {expectedUpdatedAt: afterStart.updatedAt},
    );

    const storeB = new PrismaSessionStore(getTestPrisma());
    const reloaded = await storeB.get(sessionId);

    expect(reloaded?.session.currentRound?.currentWord).toBe('cot');
    expect(reloaded?.session.currentRound?.activePlayerIndex).toBe(1);
    expect(reloaded?.dictionaryId).toBe(manifest.id);
  });

  it('rejects saves when updatedAt does not match', async () => {
    const sessionId = randomUUID();
    const {manifest} = getProductionDictionary();
    const session = createGameSession({
      players: [
        {id: 'p1', name: 'A'},
        {id: 'p2', name: 'B'},
      ],
      roundsToPlay: 1,
    });
    const store = getTestSessionStore();

    await store.create(
      sessionId,
      {
        dictionaryId: manifest.id,
        dictionaryVersion: manifest.version,
        session,
      },
      {type: MatchEventType.SessionCreated, payload: {}},
    );

    const stale = new Date(0);

    await expect(
      store.save(
        sessionId,
        session,
        {type: MatchEventType.RoundStarted, payload: {startingWord: 'cat'}},
        {expectedUpdatedAt: stale},
      ),
    ).rejects.toBeInstanceOf(ConcurrentSessionUpdateError);
  });
});