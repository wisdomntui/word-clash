import type {OnlinePlayer} from '../types/online-api.ts';

export const ONLINE_PLAYER_STORAGE_KEY = 'word-clash-online-player';

export interface StoredOnlinePlayer {
  token: string;
  player: OnlinePlayer;
}

export function readStoredOnlinePlayer(): StoredOnlinePlayer | null {
  try {
    const raw = localStorage.getItem(ONLINE_PLAYER_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !('token' in parsed) ||
      !('player' in parsed) ||
      typeof (parsed as StoredOnlinePlayer).token !== 'string' ||
      !isOnlinePlayer((parsed as StoredOnlinePlayer).player)
    ) {
      return null;
    }
    return parsed as StoredOnlinePlayer;
  } catch {
    return null;
  }
}

export function persistOnlinePlayer(value: StoredOnlinePlayer): void {
  try {
    localStorage.setItem(ONLINE_PLAYER_STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* ignore quota / private mode */
  }
}

export function clearStoredOnlinePlayer(): void {
  try {
    localStorage.removeItem(ONLINE_PLAYER_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function isOnlinePlayer(value: unknown): value is OnlinePlayer {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === 'string' &&
    typeof record.displayName === 'string' &&
    typeof record.createdAt === 'string'
  );
}