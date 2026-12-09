import type { User } from '@planet-sdk/common';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { APIError } from '@planet-sdk/common';
import { useUserStore } from './userStore';
import { createDeferred, resetAllStores } from '../test-utils';

vi.mock('../utils/apiRequests/getSessionId', () => ({
  default: async () => 'session-id',
}));

// Only the fields each test reads/asserts on are needed - not a full User.
const asUser = (profile: Record<string, unknown>) => profile as unknown as User;

// fetchUserProfile only reads `ok`, `status`, and `json()` off the response,
// so the mock only needs to cover that shape.
const fetchResponse = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response);

const BASE_PARAMS = { token: 'test-token', tenantId: 'tenant-1', locale: 'en' };

describe('userStore.fetchUserProfile', () => {
  beforeEach(() => {
    process.env.API_ENDPOINT = 'https://api.example.test';
    useUserStore.setState({ userProfile: null });
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('commits the profile to the store and resolves with it on success', async () => {
    const profile = { id: 'user-1', email: 'user@example.com' };
    vi.mocked(fetch).mockResolvedValue(fetchResponse(200, profile));

    const result = await useUserStore.getState().fetchUserProfile(BASE_PARAMS);

    expect(result).toEqual(profile);
    expect(useUserStore.getState().userProfile).toEqual(profile);
  });

  it('rejects with a matching APIError but keeps the existing profile on a 500', async () => {
    const existingProfile = asUser({ id: 'user-1', email: 'user@example.com' });
    useUserStore.setState({ userProfile: existingProfile });
    vi.mocked(fetch).mockResolvedValue(fetchResponse(500, {}));

    await expect(
      useUserStore.getState().fetchUserProfile(BASE_PARAMS)
    ).rejects.toMatchObject({ statusCode: 500 });
    expect(useUserStore.getState().userProfile).toEqual(existingProfile);
  });

  it('clears the profile on a 401, since the session is no longer valid', async () => {
    useUserStore.setState({ userProfile: asUser({ id: 'user-1' }) });
    vi.mocked(fetch).mockResolvedValue(fetchResponse(401, {}));

    await expect(
      useUserStore.getState().fetchUserProfile(BASE_PARAMS)
    ).rejects.toMatchObject({ statusCode: 401 });
    expect(useUserStore.getState().userProfile).toBeNull();
  });

  it('clears the profile on a 303, since signup is not finished', async () => {
    useUserStore.setState({ userProfile: asUser({ id: 'user-1' }) });
    vi.mocked(fetch).mockResolvedValue(fetchResponse(303, {}));

    await expect(
      useUserStore.getState().fetchUserProfile(BASE_PARAMS)
    ).rejects.toMatchObject({ statusCode: 303 });
    expect(useUserStore.getState().userProfile).toBeNull();
  });

  // Regression: the caller now owns error handling and reads `statusCode` off
  // the rejection, so a plain network failure must also arrive as an APIError
  // rather than the raw fetch error.
  it('normalizes a network failure into an APIError instead of rejecting with the raw error', async () => {
    const networkError = new TypeError('Failed to fetch');
    vi.mocked(fetch).mockRejectedValue(networkError);

    const rejection: APIError = await useUserStore
      .getState()
      .fetchUserProfile(BASE_PARAMS)
      .catch((error) => error);

    expect(rejection).toBeInstanceOf(APIError);
    expect(rejection.statusCode).toBe(0);
    expect(rejection.cause).toBe(networkError);
  });

  it('rejects with the original 403 and leaves the profile untouched when starting an impersonation attempt', async () => {
    const existingProfile = asUser({ id: 'agent-1' });
    useUserStore.setState({ userProfile: existingProfile });
    vi.mocked(fetch).mockResolvedValue(fetchResponse(403, {}));

    await expect(
      useUserStore.getState().fetchUserProfile({
        ...BASE_PARAMS,
        impersonationData: { targetEmail: 'x@y.com', supportPin: '1234' },
      })
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(useUserStore.getState().userProfile).toEqual(existingProfile);
  });
});

const PARAMS = { token: 'token', tenantId: 'ten_1', locale: 'en' };
const abortError = () => new DOMException('Aborted', 'AbortError');

describe('fetchUserProfile sequencing', () => {
  beforeEach(() => {
    resetAllStores();
    vi.stubEnv('API_ENDPOINT', 'https://api.test');
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('aborts a superseded request, so only the newest profile lands', async () => {
    const signals: AbortSignal[] = [];
    const latestResponse = createDeferred<Response>();
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init: Parameters<typeof fetch>[1]) => {
        const signal = init?.signal as AbortSignal;
        signals.push(signal);
        if (signals.length === 1) {
          return signal.aborted
            ? Promise.reject(abortError())
            : new Promise((_, reject) =>
                signal.addEventListener('abort', () => reject(abortError()))
              );
        }
        return latestResponse.promise;
      })
    );

    const { fetchUserProfile } = useUserStore.getState();
    const first = fetchUserProfile(PARAMS);
    await vi.waitFor(() => expect(signals).toHaveLength(1));
    expect(signals[0].aborted).toBe(false);
    const latest = fetchUserProfile(PARAMS);

    await expect(first).rejects.toMatchObject({ statusCode: 0 });
    expect(signals[0].aborted).toBe(true);

    latestResponse.resolve(
      new Response(JSON.stringify({ slug: 'newest' }), { status: 200 })
    );
    await expect(latest).resolves.toMatchObject({ slug: 'newest' });
    expect(useUserStore.getState().userProfile?.slug).toBe('newest');
  });

  it('hides the real failure of a superseded request from the caller', async () => {
    // The older request still completes after being superseded, as if its reply was already read before the abort. Its 401 must not reach the caller, or the caller's handler would log out a valid session.
    const older = createDeferred<Response>();
    const newer = createDeferred<Response>();
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockReturnValueOnce(older.promise)
        .mockReturnValueOnce(newer.promise)
    );

    const { fetchUserProfile } = useUserStore.getState();
    const first = fetchUserProfile(PARAMS);
    const second = fetchUserProfile(PARAMS);

    newer.resolve(
      new Response(JSON.stringify({ slug: 'newest' }), { status: 200 })
    );
    await second;
    older.resolve(new Response(JSON.stringify({}), { status: 401 }));
    const error = await first.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(APIError);
    expect(error).toMatchObject({ statusCode: 0 });

    expect(useUserStore.getState().userProfile?.slug).toBe('newest');
  });
});
