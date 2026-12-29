import type {GameSession} from '@word-clash/game-engine';
import type {MatchEventType} from './match-event-types.ts';

export interface StoredSession {
  dictionaryId: string;
  dictionaryVersion: string;
  session: GameSession;
  updatedAt: Date;
}

export interface SessionStoreEvent {
  type: MatchEventType;
  roundInstanceId?: string | null;
  payload: Record<string, unknown>;
}

export interface SessionStoreSaveOptions {
  expectedUpdatedAt: Date;
}

export interface SessionStore {
  get(sessionId: string): Promise<StoredSession | undefined>;
  create(
    sessionId: string,
    record: Omit<StoredSession, 'updatedAt'>,
    event: SessionStoreEvent,
  ): Promise<void>;
  save(
    sessionId: string,
    session: GameSession,
    event: SessionStoreEvent,
    options: SessionStoreSaveOptions,
  ): Promise<void>;
}