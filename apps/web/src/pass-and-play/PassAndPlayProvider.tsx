import {useRef, useState, type ReactNode} from 'react';
import {
  SessionPhase,
  createGameSession,
  isDictionaryWord,
  startRound,
  type GameSession,
  type WordDictionary,
} from '../lib/game-engine.ts';
import {loadDictionary} from '../lib/load-dictionary.ts';
import {
  PassAndPlayContext,
  type DictionaryStatus,
  type StartRoundOutcome,
} from './PassAndPlayContext.ts';
import {startingWordErrorMessage} from './session-messages.ts';
import type {PassAndPlaySetup} from './setup-types.ts';
import {usePassAndPlaySetup} from './usePassAndPlaySetup.ts';

type DictionaryState =
  | {status: 'ready'; dictionary: WordDictionary; error: null}
  | {status: 'error'; dictionary: null; error: string};

function readDictionary(): DictionaryState {
  try {
    return {status: 'ready', dictionary: loadDictionary(), error: null};
  } catch {
    return {
      status: 'error',
      dictionary: null,
      error: 'The word list could not be loaded.',
    };
  }
}

function createSessionFromSetup(setup: PassAndPlaySetup): GameSession {
  return createGameSession({
    players: setup.players.map((player) => ({
      id: player.id,
      name: player.name.trim(),
    })),
    roundsToPlay: setup.roundsToPlay,
  });
}

export function PassAndPlayProvider({children}: {children: ReactNode}) {
  const {setup, setupConfirmed} = usePassAndPlaySetup();
  const [dictionaryState] = useState<DictionaryState>(readDictionary);
  const [session, setSession] = useState<GameSession | null>(null);
  const sessionRef = useRef<GameSession | null>(null);
  const roundStartInFlight = useRef(false);

  const dictionaryStatus: DictionaryStatus = dictionaryState.status;

  function replaceSession(next: GameSession | null) {
    sessionRef.current = next;
    setSession(next);
  }

  function beginMatch() {
    replaceSession(createSessionFromSetup(setup));
  }

  function abandonMatch() {
    roundStartInFlight.current = false;
    replaceSession(null);
  }

  function startRoundWithWord(startingWord: string): StartRoundOutcome {
    if (roundStartInFlight.current) {
      return {ok: false, message: 'The round is already starting.'};
    }

    if (dictionaryState.status !== 'ready') {
      return {ok: false, message: dictionaryState.error};
    }

    if (!setupConfirmed) {
      return {ok: false, message: 'Confirm the player setup first.'};
    }

    const word = startingWord.trim();
    if (word.length === 0) {
      return {ok: false, message: 'Enter a starting word.'};
    }

    let current = sessionRef.current;
    if (!current || current.phase !== SessionPhase.AwaitingRound) {
      if (current?.phase === SessionPhase.RoundActive) {
        return {ok: false, message: 'A round is already in progress.'};
      }
      current = createSessionFromSetup(setup);
    }

    roundStartInFlight.current = true;
    try {
      const result = startRound(current, word, dictionaryState.dictionary);
      if (!result.accepted) {
        return {ok: false, message: startingWordErrorMessage(result.reason)};
      }

      replaceSession(result.session);
      return {ok: true};
    } catch {
      // createRound currently throws when the starting word is not in the dictionary.
      if (!isDictionaryWord(word, dictionaryState.dictionary)) {
        return {ok: false, message: 'That word is not in the dictionary.'};
      }

      return {ok: false, message: 'The round could not be started.'};
    } finally {
      roundStartInFlight.current = false;
    }
  }

  const value = {
    dictionaryStatus,
    dictionaryError: dictionaryState.error,
    dictionary: dictionaryState.dictionary,
    session,
    beginMatch,
    abandonMatch,
    startRoundWithWord,
  };

  return (
    <PassAndPlayContext.Provider value={value}>
      {children}
    </PassAndPlayContext.Provider>
  );
}
