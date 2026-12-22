import {createContext} from 'react';
import type {GameSession, WordDictionary} from '../lib/game-engine.ts';

export type DictionaryStatus = 'ready' | 'error';

export type StartRoundOutcome =
  | {ok: true}
  | {ok: false; message: string};

export type PassAndPlayContextValue = {
  dictionaryStatus: DictionaryStatus;
  dictionaryError: string | null;
  dictionary: WordDictionary | null;
  session: GameSession | null;
  beginMatch: () => void;
  abandonMatch: () => void;
  startRoundWithWord: (startingWord: string) => StartRoundOutcome;
};

export const PassAndPlayContext =
  createContext<PassAndPlayContextValue | null>(null);
