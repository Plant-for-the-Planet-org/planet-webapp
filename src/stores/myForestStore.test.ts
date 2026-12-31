import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useMyForestStore } from './myForestStore';
import { useErrorHandlingStore } from './errorHandlingStore';
import { resetAllStores } from '../test-utils';
import {
  clearImpersonationData,
  storeImpersonationData,
} from '../utils/impersonation';

const summary = {
  totals: { trees: 196, interventions: 4, projects: 2, lastRegisteredAt: null },
  migrated: { trees: 45, interventions: 1 },
  byType: [],
  projects: [],
};

const respond = (status: number, body: unknown) =>
  vi
    .mocked(fetch)
    .mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe('myForestStore.fetchTreemapperTrees', () => {
  const fetchTrees = () =>
    useMyForestStore.getState().fetchTreemapperTrees('test-token');

  beforeEach(() => {
    resetAllStores();
    vi.stubEnv('API_ENDPOINT', 'https://api.test');
    vi.stubEnv('TREEMAPPER_API_URL', 'https://treemapper.test/api');
    vi.stubGlobal('fetch', vi.fn());
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    clearImpersonationData();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('stores the summary and sends only the Authorization header, since TreeMapper CORS rejects others', async () => {
    respond(200, { statusCode: 200, data: summary });

    await fetchTrees();

    expect(fetch).toHaveBeenCalledWith(
      'https://treemapper.test/api/users/me/trees',
      expect.objectContaining({
        headers: { Authorization: 'Bearer test-token' },
      })
    );
    expect(useMyForestStore.getState().treemapperTrees).toEqual(summary);
  });

  it('shows no error to the user when TreeMapper fails', async () => {
    respond(401, { message: 'Unauthorized' });

    await fetchTrees();

    expect(useMyForestStore.getState().treemapperTrees).toBeNull();
    expect(useErrorHandlingStore.getState().errors).toBeNull();
  });

  it('does not call TreeMapper while impersonating', async () => {
    storeImpersonationData({ targetEmail: 'a@example.com', supportPin: '1' });

    await fetchTrees();

    expect(fetch).not.toHaveBeenCalled();
  });
});
