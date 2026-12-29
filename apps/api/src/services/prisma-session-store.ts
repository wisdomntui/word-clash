import type {Prisma, PrismaClient} from '@prisma/client';
import type {GameSession} from '@word-clash/game-engine';
import {ConcurrentSessionUpdateError} from '../errors/session-store-errors.ts';
import {
  parseStoredSessionState,
  serializeGameSession,
} from '../lib/session-serialization.ts';
import type {
  SessionStore,
  SessionStoreEvent,
  SessionStoreSaveOptions,
  StoredSession,
} from './session-store.ts';

export class PrismaSessionStore implements SessionStore {
  constructor(private readonly prisma: PrismaClient) {}

  async get(sessionId: string): Promise<StoredSession | undefined> {
    const row = await this.prisma.matchSession.findUnique({
      where: {id: sessionId},
    });

    if (!row) {
      return undefined;
    }

    return {
      dictionaryId: row.dictionaryId,
      dictionaryVersion: row.dictionaryVersion,
      session: parseStoredSessionState(row.sessionState),
      updatedAt: row.updatedAt,
    };
  }

  async create(
    sessionId: string,
    record: Omit<StoredSession, 'updatedAt'>,
    event: SessionStoreEvent,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.matchSession.create({
        data: {
          id: sessionId,
          dictionaryId: record.dictionaryId,
          dictionaryVersion: record.dictionaryVersion,
          sessionState: serializeGameSession(record.session) as unknown as Prisma.InputJsonValue,
        },
      });
      await tx.matchEvent.create({
        data: this.eventCreateData(sessionId, event),
      });
    });
  }

  async save(
    sessionId: string,
    session: GameSession,
    event: SessionStoreEvent,
    options: SessionStoreSaveOptions,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const {count} = await tx.matchSession.updateMany({
        where: {
          id: sessionId,
          updatedAt: options.expectedUpdatedAt,
        },
        data: {
          sessionState: serializeGameSession(session) as unknown as Prisma.InputJsonValue,
        },
      });

      if (count === 0) {
        throw new ConcurrentSessionUpdateError();
      }

      await tx.matchEvent.create({
        data: this.eventCreateData(sessionId, event),
      });
    });
  }

  private eventCreateData(
    sessionId: string,
    event: SessionStoreEvent,
  ): Prisma.MatchEventCreateInput {
    return {
      session: {connect: {id: sessionId}},
      type: event.type,
      roundInstanceId: event.roundInstanceId ?? null,
      payload: event.payload as Prisma.InputJsonValue,
    };
  }
}