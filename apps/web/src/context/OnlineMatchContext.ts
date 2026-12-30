import {createContext} from 'react';
import type {WordHistoryEntry} from '../features/gameplay/word-history.ts';
import type {RoomDto, RoundDto, SessionDto} from '../types/online-api.ts';

export type OnlineMatchBootstrapStatus = 'idle' | 'loading' | 'ready' | 'error';

export type OnlineStartRoundOutcome =
  | {ok: true}
  | {ok: false; message: string};

export type OnlineRoundActionOutcome =
  | {ok: true; roundCompleted: false}
  | {
      ok: true;
      roundCompleted: true;
      nextPath: '/online/round-result';
    }
  | {ok: false; message: string};

export type OnlineMatchContextValue = {
  roomCode: string | null;
  sessionId: string | null;
  room: RoomDto | null;
  session: SessionDto | null;
  lastCompletedRound: RoundDto | null;
  wordHistory: WordHistoryEntry[];
  bootstrapStatus: OnlineMatchBootstrapStatus;
  loadError: string | null;
  actionError: string | null;
  pollError: string | null;
  isHost: boolean;
  bootstrapFromRoomCode: (code: string) => Promise<void>;
  restoreFromStorage: () => Promise<void>;
  refreshSession: () => Promise<void>;
  clearMatch: () => void;
  setLastCompletedRound: (round: RoundDto | null) => void;
  startRoundWithWord: (startingWord: string) => Promise<OnlineStartRoundOutcome>;
  submitMove: (word: string) => Promise<OnlineRoundActionOutcome>;
  expireTurn: () => Promise<OnlineRoundActionOutcome>;
  recordCompletedRound: () => Promise<OnlineRoundActionOutcome>;
  savePausedTurn: (turnKey: string, remainingMs: number) => void;
  peekPausedTurn: (turnKey: string) => number | null;
  pauseHistoryClock: () => void;
  resumeHistoryClock: () => void;
  historyNowMs: () => number;
};

export const OnlineMatchContext = createContext<OnlineMatchContextValue | null>(
  null,
);