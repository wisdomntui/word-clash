import {useCallback, useEffect, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {ApiError} from '../services/api-client.ts';
import type {RoomDto, RoundsToPlay, TurnSeconds} from '../types/online-api.ts';
import {
  mapLobbyLoadError,
  mapStartRoomError,
} from '../features/online/utils/lobby.ts';
import {useOnlinePlayer} from './useOnlinePlayer.ts';

const POLL_MS = 3000;

function startingPath(code: string): string {
  return `/online/starting?code=${encodeURIComponent(code)}`;
}

export function useRoomLobby(roomCode: string) {
  const navigate = useNavigate();
  const {api, player} = useOnlinePlayer();
  const [room, setRoom] = useState<RoomDto | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pollError, setPollError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigatedToStartingRef = useRef(false);
  const code = roomCode.trim().toUpperCase();

  const goToStarting = useCallback(
    (targetCode: string, sessionId?: string) => {
      if (navigatedToStartingRef.current) {
        return;
      }
      navigatedToStartingRef.current = true;
      navigate(startingPath(targetCode), {
        replace: true,
        state: {sessionId},
      });
    },
    [navigate],
  );

  const refresh = useCallback(async () => {
    if (!code) {
      setLoadError('Invalid room code.');
      setLoading(false);
      return;
    }

    try {
      const result = await api.getRoom(code);
      setRoom(result.room);
      setLoadError(null);
      setPollError(null);
      if (result.room.status === 'starting') {
        goToStarting(result.room.code, result.room.matchSessionId);
      }
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 403 || error.status === 404)
      ) {
        setLoadError(mapLobbyLoadError(error));
        setRoom(null);
        setPollError(null);
      } else {
        setPollError(
          error instanceof ApiError
            ? error.message
            : 'Could not refresh the lobby. Showing the last update.',
        );
      }
    } finally {
      setLoading(false);
    }
  }, [api, code, goToStarting]);

  useEffect(() => {
    navigatedToStartingRef.current = false;
    setLoading(true);
    setLoadError(null);
    setPollError(null);
  }, [code]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!code || loadError) {
      return;
    }

    function tick() {
      if (document.hidden) {
        return;
      }
      void refresh();
    }

    const id = window.setInterval(tick, POLL_MS);
    return () => window.clearInterval(id);
  }, [code, loadError, refresh]);

  const setReady = useCallback(
    async (ready: boolean) => {
      setActionError(null);
      setBusy(true);
      try {
        const result = await api.setRoomReady(code, ready);
        setRoom(result.room);
      } catch (error) {
        setActionError(
          error instanceof ApiError ? error.message : 'Could not update ready status',
        );
      } finally {
        setBusy(false);
      }
    },
    [api, code],
  );

  const updateSettings = useCallback(
    async (body: {roundsToPlay?: RoundsToPlay; turnSeconds?: TurnSeconds}) => {
      setActionError(null);
      setBusy(true);
      try {
        const result = await api.updateRoomSettings(code, body);
        setRoom(result.room);
      } catch (error) {
        setActionError(
          error instanceof ApiError
            ? error.message
            : 'Could not update game settings',
        );
      } finally {
        setBusy(false);
      }
    },
    [api, code],
  );

  const startMatch = useCallback(async () => {
    setActionError(null);
    setBusy(true);
    try {
      const result = await api.startRoom(code);
      setRoom(result.room);
      goToStarting(result.room.code, result.sessionId);
    } catch (error) {
      setActionError(mapStartRoomError(error));
    } finally {
      setBusy(false);
    }
  }, [api, code, goToStarting]);

  const leaveRoom = useCallback(async (): Promise<
    {ok: true} | {ok: false; message: string}
  > => {
    setActionError(null);
    setBusy(true);
    try {
      await api.leaveRoom(code);
      return {ok: true};
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Could not leave the room';
      setActionError(message);
      return {ok: false, message};
    } finally {
      setBusy(false);
    }
  }, [api, code]);

  const membership = room?.members.find(
    (member) => member.playerId === player?.id,
  );
  const isHost = membership?.isHost ?? false;

  return {
    room,
    loading,
    loadError,
    pollError,
    actionError,
    busy,
    isHost,
    membership,
    refresh,
    setReady,
    updateSettings,
    startMatch,
    leaveRoom,
  };
}