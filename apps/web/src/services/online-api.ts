import {getApiBaseUrl} from '../config/api.ts';
import {createApiClient, type ApiClient} from './api-client.ts';
import type {
  CreateRoomBody,
  GuestAuthResponse,
  OnlinePlayer,
  RoomDto,
  SessionResponse,
  StartMatchResponse,
  UpdateRoomSettingsBody,
} from '../types/online-api.ts';

export interface OnlineApi {
  createGuest(displayName: string): Promise<GuestAuthResponse>;
  getMe(): Promise<{player: OnlinePlayer}>;
  createRoom(body?: CreateRoomBody): Promise<{room: RoomDto}>;
  joinRoom(code: string): Promise<{room: RoomDto}>;
  getRoom(code: string): Promise<{room: RoomDto}>;
  setRoomReady(code: string, ready: boolean): Promise<{room: RoomDto}>;
  updateRoomSettings(
    code: string,
    body: UpdateRoomSettingsBody,
  ): Promise<{room: RoomDto}>;
  leaveRoom(code: string): Promise<{room: RoomDto} | undefined>;
  startRoom(code: string): Promise<StartMatchResponse>;
  getSession(sessionId: string): Promise<SessionResponse>;
  startRound(
    sessionId: string,
    startingWord: string,
  ): Promise<SessionResponse>;
  submitMove(
    sessionId: string,
    playerId: string,
    word: string,
  ): Promise<SessionResponse>;
  expireTurn(sessionId: string): Promise<SessionResponse>;
  completeRound(sessionId: string): Promise<SessionResponse>;
}

/** API client bound to a token (for calls immediately after guest sign-in). */
export function createOnlineApiForToken(token: string): OnlineApi {
  return createOnlineApi(
    createApiClient({
      baseUrl: getApiBaseUrl(),
      getToken: () => token,
    }),
  );
}

export function createOnlineApi(client: ApiClient): OnlineApi {
  const roomPath = (code: string) =>
    `/v1/rooms/${encodeURIComponent(code.toUpperCase())}`;

  return {
    createGuest: (displayName) =>
      client.post<GuestAuthResponse>(
        '/v1/auth/guest',
        {displayName},
        {auth: false},
      ),
    getMe: () => client.get<{player: OnlinePlayer}>('/v1/auth/me'),
    createRoom: (body) => client.post<{room: RoomDto}>('/v1/rooms', body ?? {}),
    joinRoom: (code) =>
      client.post<{room: RoomDto}>('/v1/rooms/join', {code}),
    getRoom: (code) => client.get<{room: RoomDto}>(roomPath(code)),
    setRoomReady: (code, ready) =>
      client.patch<{room: RoomDto}>(`${roomPath(code)}/ready`, {ready}),
    updateRoomSettings: (code, body) =>
      client.patch<{room: RoomDto}>(`${roomPath(code)}/settings`, body),
    leaveRoom: (code) =>
      client.post<{room: RoomDto} | undefined>(`${roomPath(code)}/leave`),
    startRoom: (code) =>
      client.post<StartMatchResponse>(`${roomPath(code)}/start`),
    getSession: (sessionId) =>
      client.get<SessionResponse>(
        `/v1/sessions/${encodeURIComponent(sessionId)}`,
      ),
    startRound: (sessionId, startingWord) =>
      client.post<SessionResponse>(
        `/v1/sessions/${encodeURIComponent(sessionId)}/rounds`,
        {startingWord},
      ),
    submitMove: (sessionId, playerId, word) =>
      client.post<SessionResponse>(
        `/v1/sessions/${encodeURIComponent(sessionId)}/moves`,
        {playerId, word},
      ),
    expireTurn: (sessionId) =>
      client.post<SessionResponse>(
        `/v1/sessions/${encodeURIComponent(sessionId)}/expire-turn`,
      ),
    completeRound: (sessionId) =>
      client.post<SessionResponse>(
        `/v1/sessions/${encodeURIComponent(sessionId)}/complete-round`,
      ),
  };
}