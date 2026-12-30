import request from 'supertest';
import type {Express} from 'express';
import {beforeAll, beforeEach, describe, expect, it} from 'vitest';
import {createApp} from '../app.ts';
import {loadEnv, resetEnvCacheForTests} from '../config/env.ts';
import {ROOM_CODE_LENGTH} from '../lib/room-code.ts';
import {
  getTestPrisma,
  getTestSessionStore,
  resetTestDatabase,
} from '../test/test-database.ts';

interface GuestClient {
  token: string;
  playerId: string;
  displayName: string;
}

async function createGuest(
  app: Express,
  displayName: string,
): Promise<GuestClient> {
  const response = await request(app)
    .post('/v1/auth/guest')
    .send({displayName});

  expect(response.status).toBe(201);
  return {
    token: response.body.token,
    playerId: response.body.player.id,
    displayName: response.body.player.displayName,
  };
}

function authed(server: Express, token: string) {
  const authorization = `Bearer ${token}`;
  return {
    get: (url: string) =>
      request(server).get(url).set('Authorization', authorization),
    post: (url: string) =>
      request(server).post(url).set('Authorization', authorization),
    patch: (url: string) =>
      request(server).patch(url).set('Authorization', authorization),
  };
}

describe('room lobby endpoints', () => {
  beforeAll(() => {
    resetEnvCacheForTests();
    process.env.NODE_ENV = 'test';
    process.env.LOG_LEVEL = 'silent';
    process.env.AUTH_TOKEN_PEPPER = 'test-auth-token-pepper-value';
    loadEnv(process.env, {force: true});
  });

  beforeEach(async () => {
    await resetTestDatabase();
  });

  function app() {
    return createApp({
      sessionStore: getTestSessionStore(),
      prisma: getTestPrisma(),
    });
  }

  it('requires authentication for room routes', async () => {
    const response = await request(app()).post('/v1/rooms').send({});
    expect(response.status).toBe(401);
  });

  it('creates a room and returns the host as the only member', async () => {
    const host = await createGuest(app(), 'Host');

    const server = app();
    const created = await authed(server, host.token)
      .post('/v1/rooms')
      .send({roundsToPlay: 5, turnSeconds: 20});

    expect(created.status).toBe(201);
    expect(created.body.room.settings).toEqual({
      roundsToPlay: 5,
      turnSeconds: 20,
    });
    expect(created.body.room.members).toHaveLength(1);
    expect(created.body.room.members[0]).toMatchObject({
      playerId: host.playerId,
      displayName: 'Host',
      isHost: true,
      isReady: false,
    });
    expect(created.body.room.code).toHaveLength(ROOM_CODE_LENGTH);
  });

  it('lets a second player join and toggle ready', async () => {
    const host = await createGuest(app(), 'Host');
    const guest = await createGuest(app(), 'Guest');

    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;

    const joined = await authed(server, guest.token)
      .post('/v1/rooms/join')
      .send({code});
    expect(joined.status).toBe(200);
    expect(joined.body.room.members).toHaveLength(2);

    const ready = await authed(server, guest.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});
    expect(ready.body.room.members.find(
      (m: {playerId: string}) => m.playerId === guest.playerId,
    )?.isReady).toBe(true);
  });

  it('allows the host to update settings and clears ready flags', async () => {
    const host = await createGuest(app(), 'Host');
    const guest = await createGuest(app(), 'Guest');

    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;

    await authed(server, guest.token).post('/v1/rooms/join').send({code});
    await authed(server, guest.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});

    const updated = await authed(server, host.token)
      .patch(`/v1/rooms/${code}/settings`)
      .send({roundsToPlay: 10});

    expect(updated.status).toBe(200);
    expect(updated.body.room.settings.roundsToPlay).toBe(10);
    expect(
      updated.body.room.members.every((m: {isReady: boolean}) => !m.isReady),
    ).toBe(true);
  });

  it('forbids non-host setting changes', async () => {
    const host = await createGuest(app(), 'Host');
    const guest = await createGuest(app(), 'Guest');

    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;
    await authed(server, guest.token).post('/v1/rooms/join').send({code});

    const denied = await authed(server, guest.token)
      .patch(`/v1/rooms/${code}/settings`)
      .send({turnSeconds: 30});

    expect(denied.status).toBe(403);
    expect(denied.body.error.code).toBe('FORBIDDEN');
  });

  it('rejects joining a full room', async () => {
    const players = await Promise.all(
      Array.from({length: 6}, (_, i) => createGuest(app(), `P${i + 1}`)),
    );
    const host = players[0]!;
    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;

    for (const player of players.slice(1)) {
      await authed(server, player.token).post('/v1/rooms/join').send({code});
    }

    const outsider = await createGuest(server, 'Outsider');
    const full = await authed(server, outsider.token)
      .post('/v1/rooms/join')
      .send({code});

    expect(full.status).toBe(409);
    expect(full.body.error.code).toBe('ROOM_FULL');
  });

  it('transfers host when the host leaves', async () => {
    const host = await createGuest(app(), 'Host');
    const guest = await createGuest(app(), 'Guest');

    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;
    await authed(server, guest.token).post('/v1/rooms/join').send({code});

    const left = await authed(server, host.token).post(`/v1/rooms/${code}/leave`);
    expect(left.status).toBe(200);
    expect(left.body.room.hostPlayerId).toBe(guest.playerId);
    expect(
      left.body.room.members.find(
        (m: {playerId: string}) => m.playerId === guest.playerId,
      )?.isHost,
    ).toBe(true);
  });

  it('returns the lobby from GET for a member', async () => {
    const host = await createGuest(app(), 'Host');
    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;

    const fetched = await authed(server, host.token).get(`/v1/rooms/${code}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.room).toMatchObject({
      code,
      hostPlayerId: host.playerId,
      settings: created.body.room.settings,
      members: created.body.room.members,
    });
  });

  it('forbids GET for a non-member', async () => {
    const host = await createGuest(app(), 'Host');
    const outsider = await createGuest(app(), 'Outsider');
    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;

    const denied = await authed(server, outsider.token).get(`/v1/rooms/${code}`);
    expect(denied.status).toBe(403);
    expect(denied.body.error.code).toBe('FORBIDDEN');
  });

  it('rejects creating a room while already in a lobby', async () => {
    const host = await createGuest(app(), 'Host');
    const server = app();
    await authed(server, host.token).post('/v1/rooms').send({});

    const again = await authed(server, host.token).post('/v1/rooms').send({});
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('ALREADY_IN_ROOM');
  });

  it('rejects joining a second lobby', async () => {
    const host = await createGuest(app(), 'Host');
    const guest = await createGuest(app(), 'Guest');
    const server = app();
    const roomA = await authed(server, host.token).post('/v1/rooms').send({});
    const roomB = await authed(server, guest.token).post('/v1/rooms').send({});

    const conflict = await authed(server, guest.token)
      .post('/v1/rooms/join')
      .send({code: roomA.body.room.code});

    expect(conflict.status).toBe(409);
    expect(conflict.body.error.code).toBe('ALREADY_IN_ROOM');

    const stillInB = await authed(server, guest.token).get(
      `/v1/rooms/${roomB.body.room.code}`,
    );
    expect(stillInB.status).toBe(200);
  });

  it('starts a match when the host is ready and all members are ready', async () => {
    const host = await createGuest(app(), 'Host');
    const guest = await createGuest(app(), 'Guest');

    const server = app();
    const created = await authed(server, host.token)
      .post('/v1/rooms')
      .send({roundsToPlay: 3, turnSeconds: 10});
    const code = created.body.room.code;

    await authed(server, guest.token).post('/v1/rooms/join').send({code});
    await authed(server, host.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});
    await authed(server, guest.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});

    const started = await authed(server, host.token).post(
      `/v1/rooms/${code}/start`,
    );

    expect(started.status).toBe(201);
    expect(started.body.sessionId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(started.body.room.status).toBe('starting');
    expect(started.body.room.matchSessionId).toBe(started.body.sessionId);
    expect(started.body.room.settings.roundsToPlay).toBe(3);
    expect(started.body.session.match.players).toEqual([
      {id: host.playerId, name: 'Host'},
      {id: guest.playerId, name: 'Guest'},
    ]);
    expect(started.body.session.match.roundsToPlay).toBe(3);

    const persisted = await getTestPrisma().matchSession.findUnique({
      where: {id: started.body.sessionId},
    });
    expect(persisted).not.toBeNull();
  });

  it('rejects start with fewer than two players', async () => {
    const host = await createGuest(app(), 'Solo');
    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;
    await authed(server, host.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});

    const response = await authed(server, host.token).post(
      `/v1/rooms/${code}/start`,
    );
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('NOT_ENOUGH_PLAYERS');
  });

  it('rejects a second start after the match has begun', async () => {
    const host = await createGuest(app(), 'Host');
    const guest = await createGuest(app(), 'Guest');
    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;
    await authed(server, guest.token).post('/v1/rooms/join').send({code});
    await authed(server, host.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});
    await authed(server, guest.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});

    await authed(server, host.token).post(`/v1/rooms/${code}/start`).expect(201);

    const again = await authed(server, host.token).post(
      `/v1/rooms/${code}/start`,
    );
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('ROOM_ALREADY_STARTED');

    const orphanCount = await getTestPrisma().matchSession.count();
    expect(orphanCount).toBe(1);
  });

  it('rejects leave after the match has started', async () => {
    const host = await createGuest(app(), 'Host');
    const guest = await createGuest(app(), 'Guest');
    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;
    await authed(server, guest.token).post('/v1/rooms/join').send({code});
    await authed(server, host.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});
    await authed(server, guest.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});
    await authed(server, host.token).post(`/v1/rooms/${code}/start`).expect(201);

    const left = await authed(server, guest.token).post(
      `/v1/rooms/${code}/leave`,
    );
    expect(left.status).toBe(409);
    expect(left.body.error.code).toBe('MATCH_STARTING');
  });

  it('forbids non-host start and start when not all ready', async () => {
    const host = await createGuest(app(), 'Host');
    const guest = await createGuest(app(), 'Guest');
    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;
    await authed(server, guest.token).post('/v1/rooms/join').send({code});
    await authed(server, host.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});
    await authed(server, guest.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: true});

    const denied = await authed(server, guest.token).post(
      `/v1/rooms/${code}/start`,
    );
    expect(denied.status).toBe(403);

    await authed(server, host.token)
      .patch(`/v1/rooms/${code}/ready`)
      .send({ready: false});

    const notReady = await authed(server, host.token).post(
      `/v1/rooms/${code}/start`,
    );
    expect(notReady.status).toBe(409);
    expect(notReady.body.error.code).toBe('NOT_ALL_READY');
  });

  it('deletes the room when the last member leaves', async () => {
    const host = await createGuest(app(), 'Solo');
    const server = app();
    const created = await authed(server, host.token).post('/v1/rooms').send({});
    const code = created.body.room.code;

    const left = await authed(server, host.token).post(`/v1/rooms/${code}/leave`);
    expect(left.status).toBe(204);

    const count = await getTestPrisma().room.count({where: {code}});
    expect(count).toBe(0);
  });
});