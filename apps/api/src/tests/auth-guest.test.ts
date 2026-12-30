import request from 'supertest';
import {beforeAll, beforeEach, describe, expect, it} from 'vitest';
import {createApp} from '../app.ts';
import {loadEnv, resetEnvCacheForTests} from '../config/env.ts';
import {
  getTestPrisma,
  getTestSessionStore,
  resetTestDatabase,
} from '../test/test-database.ts';

describe('guest authentication', () => {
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

  it('creates a guest player and returns a bearer token', async () => {
    const response = await request(app())
      .post('/v1/auth/guest')
      .send({displayName: 'Alex'});

    expect(response.status).toBe(201);
    expect(response.body.player).toMatchObject({
      id: expect.any(String),
      displayName: 'Alex',
      createdAt: expect.any(String),
    });
    expect(response.body.token).toEqual(expect.any(String));

    const row = await getTestPrisma().player.findUnique({
      where: {id: response.body.player.id},
      select: {displayName: true, tokenHash: true},
    });
    expect(row).toEqual({
      displayName: 'Alex',
      tokenHash: expect.not.stringMatching(response.body.token),
    });
  });

  it('returns the current player from /v1/auth/me when authorized', async () => {
    const created = await request(app())
      .post('/v1/auth/guest')
      .send({displayName: 'Sam'});

    const me = await request(app())
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${created.body.token}`);

    expect(me.status).toBe(200);
    expect(me.body).toEqual({player: created.body.player});
  });

  it('rejects /v1/auth/me without a bearer token', async () => {
    const response = await request(app()).get('/v1/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects /v1/auth/me with an unknown token', async () => {
    const response = await request(app())
      .get('/v1/auth/me')
      .set('Authorization', 'Bearer not-a-valid-token');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHORIZED');
  });

  it('validates guest displayName', async () => {
    const empty = await request(app()).post('/v1/auth/guest').send({displayName: '   '});
    expect(empty.status).toBe(400);
    expect(empty.body.error.code).toBe('VALIDATION_ERROR');

    const long = await request(app())
      .post('/v1/auth/guest')
      .send({displayName: 'x'.repeat(33)});
    expect(long.status).toBe(400);
  });

  it('rejects a missing displayName', async () => {
    const response = await request(app()).post('/v1/auth/guest').send({});

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects malformed JSON with a validation error', async () => {
    const response = await request(app())
      .post('/v1/auth/guest')
      .set('Content-Type', 'application/json')
      .send('{"displayName":');

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request body must be valid JSON',
      },
    });
  });
});