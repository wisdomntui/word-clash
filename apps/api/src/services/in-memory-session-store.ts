import type {GameSession} from '@word-clash/game-engine';

/** Non-durable process-local store. Replaced by persistence in Phase 5. */
export class InMemorySessionStore {
  private readonly sessions = new Map<string, GameSession>();

  get(sessionId: string): GameSession | undefined {
    return this.sessions.get(sessionId);
  }

  set(sessionId: string, session: GameSession): void {
    this.sessions.set(sessionId, session);
  }

  has(sessionId: string): boolean {
    return this.sessions.has(sessionId);
  }

  clear(): void {
    this.sessions.clear();
  }
}
