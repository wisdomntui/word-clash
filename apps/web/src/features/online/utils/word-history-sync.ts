import {normalizeWord} from '../../../services/game-engine.ts';
import type {WordHistoryEntry} from '../../gameplay/word-history.ts';
import type {RoundDto} from '../../../types/online-api.ts';

function usedWordsToHistory(usedWords: string[]): WordHistoryEntry[] {
  const now = Date.now();
  return usedWords.map((word) => ({
    word,
    playerId: null,
    playerName: null,
    playedAtMs: now,
  }));
}

function historyWords(entries: WordHistoryEntry[]): string[] {
  return entries.map((entry) => normalizeWord(entry.word));
}

function historiesAlign(entries: WordHistoryEntry[], usedWords: string[]): boolean {
  if (entries.length !== usedWords.length) {
    return false;
  }
  return usedWords.every(
    (word, index) => historyWords(entries)[index] === normalizeWord(word),
  );
}

/**
 * Keeps client word history aligned with authoritative `usedWords` while
 * preserving richer entries (player names) when the prefix still matches.
 */
export function reconcileWordHistory(
  entries: WordHistoryEntry[],
  round: RoundDto | null,
): WordHistoryEntry[] {
  if (!round) {
    return [];
  }

  const usedWords = round.usedWords;
  if (usedWords.length === 0) {
    return [];
  }

  if (historiesAlign(entries, usedWords)) {
    return entries;
  }

  if (
    entries.length > 0 &&
    entries.length < usedWords.length &&
    historiesAlign(entries, usedWords.slice(0, entries.length))
  ) {
    const now = Date.now();
    const tail = usedWords.slice(entries.length).map((word) => ({
      word,
      playerId: null,
      playerName: null,
      playedAtMs: now,
    }));
    return [...entries, ...tail];
  }

  return usedWordsToHistory(usedWords);
}

export function appendHistoryEntry(
  entries: WordHistoryEntry[],
  entry: WordHistoryEntry,
): WordHistoryEntry[] {
  const normalized = normalizeWord(entry.word);
  const duplicate = entries.some(
    (existing) => normalizeWord(existing.word) === normalized,
  );
  if (duplicate) {
    return entries;
  }
  return [...entries, entry];
}

/** Enrich an existing row (e.g. from poll reconcile) or append when missing. */
export function mergeHistoryEntry(
  entries: WordHistoryEntry[],
  entry: WordHistoryEntry,
): WordHistoryEntry[] {
  const normalized = normalizeWord(entry.word);
  const index = entries.findLastIndex(
    (existing) => normalizeWord(existing.word) === normalized,
  );
  if (index < 0) {
    return appendHistoryEntry(entries, entry);
  }

  const existing = entries[index]!;
  const enriched: WordHistoryEntry = {
    word: existing.word,
    playerId: entry.playerId ?? existing.playerId,
    playerName: entry.playerName ?? existing.playerName,
    playedAtMs: entry.playedAtMs,
  };

  if (
    enriched.playerId === existing.playerId &&
    enriched.playerName === existing.playerName &&
    enriched.playedAtMs === existing.playedAtMs
  ) {
    return entries;
  }

  const next = [...entries];
  next[index] = enriched;
  return next;
}