import {afterEach, describe, expect, it, vi} from 'vitest';
import {createOnlineApiForToken} from '../../services/online-api.ts';

describe('createOnlineApiForToken', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends Authorization on authenticated room requests', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({room: {code: 'ABCDEF'}}), {
        status: 201,
        headers: {'Content-Type': 'application/json'},
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const api = createOnlineApiForToken('fresh-guest-token');
    await api.createRoom({roundsToPlay: 5, turnSeconds: 15});

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(new Headers(init.headers).get('Authorization')).toBe(
      'Bearer fresh-guest-token',
    );
    expect(fetchMock.mock.calls[0]?.[0]).toContain('/v1/rooms');
  });
});