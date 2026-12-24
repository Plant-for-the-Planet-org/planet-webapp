import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchSiteFires } from './fetchSiteFires';

const SAMPLE_FIRE = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [110, -7] },
  properties: {
    id: 'fire-1',
    eventDate: '2026-12-20T00:00:00Z',
    type: 'fire',
    detectedBy: 'MODIS',
    confidence: 'high',
    distance: 0,
  },
};

const stubFetch = (status: number, body: unknown) => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      })
    )
  );
};

describe('fetchSiteFires', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it('asks FireAlert for the site fires of the last 30 days', async () => {
    stubFetch(200, { type: 'FeatureCollection', features: [] });

    await fetchSiteFires('site_abc');

    const [requestUrl] = vi.mocked(fetch).mock.calls[0];
    const url = new URL(String(requestUrl));
    expect(url.pathname).toMatch(/\/fires$/);
    expect(url.searchParams.get('remoteId')).toBe('site_abc');
    expect(url.searchParams.get('span')).toBe('30d');
  });

  it('returns the fires FireAlert found', async () => {
    stubFetch(200, { type: 'FeatureCollection', features: [SAMPLE_FIRE] });

    await expect(fetchSiteFires('site_abc')).resolves.toEqual([SAMPLE_FIRE]);
  });

  // Issue #3320: a site FireAlert does not track used to be logged as an error.
  it('returns no fires and logs nothing when FireAlert does not know the site', async () => {
    const consoleError = vi.spyOn(console, 'error');
    stubFetch(404, { message: 'Site not found.' });

    await expect(fetchSiteFires('site_unknown')).resolves.toEqual([]);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('returns no fires when the reply is not a FeatureCollection', async () => {
    stubFetch(200, null);

    await expect(fetchSiteFires('site_abc')).resolves.toEqual([]);
  });

  it('throws when FireAlert fails for another reason', async () => {
    stubFetch(500, { message: 'Internal Server Error' });

    await expect(fetchSiteFires('site_abc')).rejects.toThrow(
      'FireAlert request failed with status 500'
    );
  });
});
