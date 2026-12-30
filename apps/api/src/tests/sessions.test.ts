import request from 'supertest';
import {beforeAll, beforeEach, describe, expect, it} from 'vitest';
import {createApp} from '../app.ts';
import {loadEnv, resetEnvCacheForTests} from '../config/env.ts';
import {
  getTestPrisma,
  getTestSessionStore,
  resetTestDatabase,
} from '../test/test-database.ts';

const players = [
  {id: 'p1', name: 'Ada'},
  {id: 'p2', name: 'Tunde'},
];

describe('session endpoints', () => {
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

  async function createSession() {
    const response = await request(app())
      .post('/v1/sessions')
      .send({players, roundsToPlay: 1});

    expect(response.status).toBe(201);
    return response.body as {
      sessionId: string;
      session: {currentRound: {currentWord: string} | null};
    };
  }

  it('rejects malformed create-session bodies with validation errors', async () => {
    const response = await request(app())
      .post('/v1/sessions')
      .send({players: [{id: 'p1', name: 'Ada'}], roundsToPlay: 1});

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
      },
    });
    expect(Array.isArray(response.body.error.details)).toBe(true);
  });

  it('creates a session, starts a round, and accepts a valid move', async () => {
    const created = await createSession();

    const started = await request(app())
      .post(`/v1/sessions/${created.sessionId}/rounds`)
      .send({startingWord: 'cat'});

    expect(started.status).toBe(201);
    expect(started.body.session.currentRound.currentWord).toBe('cat');

    const moved = await request(app())
      .post(`/v1/sessions/${created.sessionId}/moves`)
      .send({playerId: 'p1', word: 'cot'});

    expect(moved.status).toBe(200);
    expect(moved.body.session.currentRound.currentWord).toBe('cot');
    expect(moved.body.session.currentRound.activePlayerIndex).toBe(1);
  });

  it('rejects an invalid move with a domain error', async () => {
    const created = await createSession();

    await request(app())
      .post(`/v1/sessions/${created.sessionId}/rounds`)
      .send({startingWord: 'cat'})
      .expect(201);

    const response = await request(app())
      .post(`/v1/sessions/${created.sessionId}/moves`)
      .send({playerId: 'p1', word: 'dog'});

    expect(response.status).toBe(422);
    expect(response.body).toMatchObject({
      error: {
        code: 'MOVE_REJECTED',
        message: 'Invalid Transformation',
      },
    });
  });

  it('rejects a move when it is not the player turn', async () => {
    const created = await createSession();

    await request(app())
      .post(`/v1/sessions/${created.sessionId}/rounds`)
      .send({startingWord: 'cat'})
      .expect(201);

    const response = await request(app())
      .post(`/v1/sessions/${created.sessionId}/moves`)
      .send({playerId: 'p2', word: 'cot'});

    expect(response.status).toBe(422);
    expect(response.body).toMatchObject({
      error: {
        code: 'MOVE_REJECTED',
        message: 'Not Your Turn',
      },
    });
  });

  it('returns 404 for an unknown session', async () => {
    const response = await request(app()).get(
      '/v1/sessions/00000000-0000-4000-8000-000000000000',
    );

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      error: {
        code: 'NOT_FOUND',
      },
    });
  });

  it('expires a turn, completes the round, and rejects a second complete', async () => {
    const created = await createSession();

    await request(app())
      .post(`/v1/sessions/${created.sessionId}/rounds`)
      .send({startingWord: 'cat'})
      .expect(201);

    const expired = await request(app()).post(
      `/v1/sessions/${created.sessionId}/expire-turn`,
    );

    expect(expired.status).toBe(200);
    expect(expired.body.session.currentRound.status).toBe('completed');
    expect(expired.body.session.currentRound.winnerId).toBe('p2');

    const completed = await request(app()).post(
      `/v1/sessions/${created.sessionId}/complete-round`,
    );

    expect(completed.status).toBe(200);
    expect(completed.body.session.phase).toBe('match-complete');
    expect(completed.body.session.match.winnerId).toBe('p2');
    expect(completed.body.session.currentRound).toBeNull();

    const duplicate = await request(app()).post(
      `/v1/sessions/${created.sessionId}/complete-round`,
    );

    expect(duplicate.status).toBe(409);
    expect(duplicate.body).toMatchObject({
      error: {
        code: 'SESSION_CONFLICT',
        message: 'Match Already Complete',
      },
    });
  });

  it('rejects malformed JSON with a validation error', async () => {
    const response = await request(app())
      .post('/v1/sessions')
      .set('Content-Type', 'application/json')
      .send('{"players":');

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body must be valid JSON',
      },
    });
  });
});