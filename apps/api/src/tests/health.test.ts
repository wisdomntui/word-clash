import request from 'supertest';
import {beforeAll, describe, expect, it} from 'vitest';
import {createApp} from '../app.ts';
import {loadEnv, resetEnvCacheForTests} from '../config/env.ts';

describe('health endpoints', () => {
  beforeAll(() => {
    resetEnvCacheForTests();
    process.env.NODE_ENV = 'test';
    process.env.LOG_LEVEL = 'silent';
    loadEnv(process.env, {force: true});
  });

  it('returns ok from /health', async () => {
    const app = createApp();
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      service: 'word-clash-api',
    });
  });

  it('returns ready from /ready when the dictionary loads', async () => {
    const app = createApp();
    const response = await request(app).get('/ready');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ready',
      service: 'word-clash-api',
    });
  });

  it('returns dictionary metadata from /v1/dictionary', async () => {
    const app = createApp();
    const response = await request(app).get('/v1/dictionary');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: expect.any(String),
      version: expect.any(String),
      locale: expect.any(String),
      scowlSize: expect.any(Number),
      wordCount: expect.any(Number),
    });
  });
});
