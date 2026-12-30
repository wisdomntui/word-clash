import {createContext} from 'react';
import type {OnlineApi} from '../services/online-api.ts';
import type {OnlinePlayer} from '../types/online-api.ts';

export type OnlinePlayerStatus = 'restoring' | 'anonymous' | 'authenticated';

export interface OnlinePlayerContextValue {
  player: OnlinePlayer | null;
  token: string | null;
  status: OnlinePlayerStatus;
  /** Set when a stored session could not be verified (non-401 failure). */
  restoreError: string | null;
  api: OnlineApi;
  signInAsGuest: (displayName: string) => Promise<OnlinePlayer>;
  signOut: () => void;
  ensureGuest: (displayName: string) => Promise<{
    player: OnlinePlayer;
    api: OnlineApi;
  }>;
  retrySessionRestore: () => Promise<void>;
}

export const OnlinePlayerContext = createContext<
  OnlinePlayerContextValue | undefined
>(undefined);