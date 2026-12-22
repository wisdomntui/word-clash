export type WordHistoryEntry = {
  word: string;
  playerId: string | null;
  playerName: string | null;
  playedAtMs: number;
};

export function formatHistoryTime(playedAtMs: number, nowMs: number): string {
  const elapsedMs = Math.max(0, nowMs - playedAtMs);
  if (elapsedMs < 5_000) {
    return 'now';
  }

  const elapsedSeconds = Math.floor(elapsedMs / 1_000);
  if (elapsedSeconds < 60) {
    return `${elapsedSeconds}s ago`;
  }

  const elapsedMinutes = Math.floor(elapsedSeconds / 60);
  return `${elapsedMinutes}m ago`;
}
