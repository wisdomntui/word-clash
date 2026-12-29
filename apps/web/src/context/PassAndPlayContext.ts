import {createContext} from 'react';
import type {
  GameSession,
  RoundState,
  WordDictionary,
} from '../services/game-engine.ts';
import type {WordHistoryEntry} from '../features/gameplay/word-history.ts';

export type DictionaryStatus = 'ready' | 'error';

export type StartRoundOutcome =
  | {ok: true}
  | {ok: false; message: string};

export type RoundActionOutcome =
  | {ok: true; roundCompleted: false}
  | {
      ok: true;
      roundCompleted: true;
      nextPath: '/round-result';
    }
  | {ok: false; message: string};

export type PassAndPlayContextValue = {
  dictionaryStatus: DictionaryStatus;
  dictionaryError: string | null;
  dictionary: WordDictionary | null;
  session: GameSession | null;
  briefingSeen: boolean;
  acknowledgeBriefing: () => void;
  wordHistory: WordHistoryEntry[];
  lastCompletedRound: RoundState | null;
  beginMatch: () => void;
  abandonMatch: () => void;
  startRoundWithWord: (startingWord: string) => StartRoundOutcome;
  submitMove: (nextWord: string) => RoundActionOutcome;
  expireTurn: () => RoundActionOutcome;
  recordCompletedRound: () => RoundActionOutcome;
  savePausedTurn: (turnKey: string, remainingMs: number) => void;
  peekPausedTurn: (turnKey: string) => number | null;
  pauseHistoryClock: () => void;
  resumeHistoryClock: () => void;
  historyNowMs: () => number;
};

export const PassAndPlayContext =
  createContext<PassAndPlayContextValue | null>(null);