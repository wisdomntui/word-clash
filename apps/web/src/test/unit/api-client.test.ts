import {afterEach, describe, expect, it, vi} from 'vitest';
import {ApiError, createApiClient} from '../../services/api-client.ts';

describe('createApiClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns parsed JSON on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ok: true}), {
          status: 200,
          headers: {'Content-Type': 'application/json'},
        }),
      ),
    );

    const client = createApiClient({baseUrl: 'http://api.test'});
    await expect(client.get<{ok: boolean}>('/v1/health')).resolves.toEqual({
      ok: true,
    });
  });

  it('throws ApiError with server error payload', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Request validation failed',
              details: [{path: 'displayName'}],
            },
          }),
          {
            status: 400,
            headers: {'Content-Type': 'application/json'},
          },
        ),
      ),
    );

    const client = createApiClient({baseUrl: 'http://api.test'});
    await expect(
      client.post('/v1/auth/guest', {displayName: ''}),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Request validation failed',
    } satisfies Partial<ApiError>);
  });

  it('sends Authorization when a token is available', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({player: {id: 'p1'}}), {
        status: 200,
        headers: {'Content-Type': 'application/json'},
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const client = createApiClient({
      baseUrl: 'http://api.test',
      getToken: () => 'secret-token',
    });
    await client.get('/v1/auth/me');

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(new Headers(init.headers).get('Authorization')).toBe(
      'Bearer secret-token',
    );
  });

  it('omits Authorization when auth is disabled', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({token: 't'}), {
        status: 201,
        headers: {'Content-Type': 'application/json'},
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const client = createApiClient({
      baseUrl: 'http://api.test',
      getToken: () => 'secret-token',
    });
    await client.post('/v1/auth/guest', {displayName: 'Ada'}, {auth: false});

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(new Headers(init.headers).get('Authorization')).toBeNull();
  });

  it('treats 204 responses as empty success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, {status: 204})),
    );

    const client = createApiClient({baseUrl: 'http://api.test'});
    await expect(
      client.post('/v1/rooms/ABC123/leave'),
    ).resolves.toBeUndefined();
  });
});