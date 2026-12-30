import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {getApiBaseUrl} from '../config/api.ts';
import {
  clearStoredOnlinePlayer,
  persistOnlinePlayer,
  readStoredOnlinePlayer,
} from '../config/online-player.ts';
import {ApiError, createApiClient} from '../services/api-client.ts';
import {
  createOnlineApi,
  createOnlineApiForToken,
  type OnlineApi,
} from '../services/online-api.ts';
import type {OnlinePlayer} from '../types/online-api.ts';
import {
  OnlinePlayerContext,
  type OnlinePlayerContextValue,
  type OnlinePlayerStatus,
} from './OnlinePlayerContext.ts';

function restoreFailureMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Could not verify your saved session';
}

export function OnlinePlayerProvider({children}: {children: ReactNode}) {
  const [player, setPlayer] = useState<OnlinePlayer | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<OnlinePlayerStatus>('restoring');
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const publicClient = useMemo(
    () => createApiClient({baseUrl: getApiBaseUrl()}),
    [],
  );

  const authedClient = useMemo(
    () =>
      createApiClient({
        baseUrl: getApiBaseUrl(),
        getToken: () => token,
      }),
    [token],
  );

  const publicApi = useMemo(() => createOnlineApi(publicClient), [publicClient]);
  const authedApi = useMemo(() => createOnlineApi(authedClient), [authedClient]);

  const applySession = useCallback((nextToken: string, nextPlayer: OnlinePlayer) => {
    setToken(nextToken);
    setPlayer(nextPlayer);
    persistOnlinePlayer({token: nextToken, player: nextPlayer});
    setRestoreError(null);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(() => {
    setToken(null);
    setPlayer(null);
    clearStoredOnlinePlayer();
    setRestoreError(null);
    setStatus('anonymous');
  }, []);

  const signInAsGuest = useCallback(
    async (displayName: string) => {
      const result = await publicApi.createGuest(displayName.trim());
      applySession(result.token, result.player);
      return result.player;
    },
    [applySession, publicApi],
  );

  const ensureGuest = useCallback(
    async (
      displayName: string,
    ): Promise<{player: OnlinePlayer; api: OnlineApi}> => {
      const trimmed = displayName.trim();
      if (token && player && player.displayName === trimmed) {
        try {
          const me = await authedApi.getMe();
          if (me.player.id === player.id) {
            setRestoreError(null);
            setStatus('authenticated');
            return {
              player: me.player,
              api: createOnlineApiForToken(token),
            };
          }
        } catch (error) {
          if (!(error instanceof ApiError) || error.status !== 401) {
            throw error;
          }
        }
      }

      const result = await publicApi.createGuest(trimmed);
      applySession(result.token, result.player);
      return {
        player: result.player,
        api: createOnlineApiForToken(result.token),
      };
    },
    [applySession, authedApi, player, publicApi, token],
  );

  const retrySessionRestore = useCallback(async () => {
    setStatus('restoring');
    setRestoreError(null);

    const stored = readStoredOnlinePlayer();
    if (!stored) {
      setStatus('anonymous');
      return;
    }

    try {
      const me = await createOnlineApi(
        createApiClient({
          baseUrl: getApiBaseUrl(),
          getToken: () => stored.token,
        }),
      ).getMe();
      applySession(stored.token, me.player);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        signOut();
        return;
      }
      setToken(null);
      setPlayer(null);
      setRestoreError(restoreFailureMessage(error));
      setStatus('anonymous');
    }
  }, [applySession, signOut]);

  useEffect(() => {
    void retrySessionRestore();
  }, [retrySessionRestore]);

  const value = useMemo<OnlinePlayerContextValue>(() => {
    const api = token ? authedApi : publicApi;
    return {
      player,
      token,
      status,
      restoreError,
      api,
      signInAsGuest,
      signOut,
      ensureGuest,
      retrySessionRestore,
    };
  }, [
    authedApi,
    ensureGuest,
    player,
    publicApi,
    restoreError,
    retrySessionRestore,
    signInAsGuest,
    signOut,
    status,
    token,
  ]);

  return (
    <OnlinePlayerContext.Provider value={value}>
      {children}
    </OnlinePlayerContext.Provider>
  );
}