export const ONLINE_MATCH_STORAGE_KEY = 'word-clash-online-match';

export interface StoredOnlineMatch {
  roomCode: string;
  sessionId: string;
}

export function readStoredOnlineMatch(): StoredOnlineMatch | null {
  try {
    const raw = localStorage.getItem(ONLINE_MATCH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !('roomCode' in parsed) ||
      !('sessionId' in parsed) ||
      typeof (parsed as StoredOnlineMatch).roomCode !== 'string' ||
      typeof (parsed as StoredOnlineMatch).sessionId !== 'string'
    ) {
      return null;
    }
    const roomCode = (parsed as StoredOnlineMatch).roomCode.trim().toUpperCase();
    const sessionId = (parsed as StoredOnlineMatch).sessionId.trim();
    if (!roomCode || !sessionId) {
      return null;
    }
    return {roomCode, sessionId};
  } catch {
    return null;
  }
}

export function persistOnlineMatch(value: StoredOnlineMatch): void {
  try {
    localStorage.setItem(
      ONLINE_MATCH_STORAGE_KEY,
      JSON.stringify({
        roomCode: value.roomCode.trim().toUpperCase(),
        sessionId: value.sessionId.trim(),
      }),
    );
  } catch {
    /* ignore quota / private mode */
  }
}

export function clearStoredOnlineMatch(): void {
  try {
    localStorage.removeItem(ONLINE_MATCH_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}