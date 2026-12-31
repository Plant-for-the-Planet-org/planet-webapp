import type {
  FireFeature,
  FireFeatureCollection,
} from '../features/common/types/fireLocation';

const FIRE_SPAN = '30d';

/**
 * Fetches the fires FireAlert has seen near a site.
 *
 * Uses a plain fetch, not useApi, because FireAlert is a separate public API and does not need Planet's headers.
 */
export async function fetchSiteFires(siteId: string): Promise<FireFeature[]> {
  const fireAlertBaseUrl =
    process.env.NEXT_PUBLIC_FIREALERT_ENDPOINT ?? 'https://fa.pp.eco/api/v1';
  const searchParams = new URLSearchParams({
    remoteId: siteId,
    span: FIRE_SPAN,
  });
  const response = await fetch(`${fireAlertBaseUrl}/fires?${searchParams}`);

  // FireAlert answers 404 for a site it does not track. That means no fires, not a failure. See #3320.
  if (response.status === 404) return [];

  if (!response.ok) {
    throw new Error(`FireAlert request failed with status ${response.status}`);
  }

  const fireCollection: FireFeatureCollection | null = await response.json();
  return fireCollection?.type === 'FeatureCollection'
    ? fireCollection.features ?? []
    : [];
}
