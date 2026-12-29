import type { Page } from '@playwright/test';
import type { InterventionsResponse } from '../support/projectDetails/data';

import { test, expect } from '../support/fixtures';
import {
  INTERVENTIONS_TIMEOUT,
  projectPath,
} from '../support/projectDetails/data';
import {
  INTERVENTIONS_URL,
  saveInterventions,
} from '../support/projectDetails/savedInterventions';

type CapturedResponse = { url: string; status: number; body: string };

declare global {
  interface Window {
    /** The page's own interventions request, kept for this setup. */
    __interventionsRequest?: Promise<CapturedResponse>;
  }
}

// TreeMapper allows 10 requests a minute per IP and does not say when to retry. Requests it turns down do not extend the wait, so asking again now and then is safe, and works whatever the length of the window.
const RATE_LIMIT_RETRY_DELAY = 15_000;
const RATE_LIMIT_MAX_WAIT = 120_000;

// The response is about 25 MB, so a slow download gets more time than other waits.
const RESPONSE_TIMEOUT = 60_000;

/**
 * Keeps a copy of the interventions response inside the page.
 * Do not use `page.route` here. Playwright then answers the CORS preflight itself, so a CORS error that breaks the real site would go unnoticed.
 * `response.body()` does not work either, because Chrome can drop a body this large before it is read.
 */
const keepInterventionsResponse = (page: Page) =>
  page.addInitScript((urlPattern) => {
    const originalFetch = window.fetch;
    window.fetch = (input, init) => {
      const request = originalFetch(input, init);
      const url = input instanceof Request ? input.url : String(input);
      if (new RegExp(urlPattern).test(url)) {
        window.__interventionsRequest = request.then(async (response) => ({
          url,
          status: response.status,
          body: await response.clone().text(),
        }));
        // The setup reads the failure later. Without this, it would also count as an uncaught page error.
        window.__interventionsRequest.catch(() => {});
      }
      return request;
    };
  }, INTERVENTIONS_URL.source);

const loadInterventions = async (page: Page): Promise<CapturedResponse> => {
  await page.goto(projectPath());
  try {
    await page.waitForFunction(
      () => window.__interventionsRequest !== undefined,
      undefined,
      { timeout: INTERVENTIONS_TIMEOUT }
    );
  } catch {
    throw new Error(
      'The page never requested interventions. Check that the project loads and that TREEMAPPER_URL is set for this environment.'
    );
  }
  let captured: CapturedResponse | null;
  try {
    captured = await page.evaluate(
      (timeout) =>
        Promise.race([
          window.__interventionsRequest as Promise<CapturedResponse>,
          new Promise<null>((resolve) =>
            setTimeout(() => resolve(null), timeout)
          ),
        ]),
      RESPONSE_TIMEOUT
    );
  } catch (error) {
    throw new Error(
      'The browser could not read the interventions response. TreeMapper may be down, or its CORS headers may block the site.',
      { cause: error }
    );
  }
  if (!captured) {
    throw new Error(
      `TreeMapper did not finish answering within ${RESPONSE_TIMEOUT / 1000} s.`
    );
  }
  return captured;
};

// The only test that calls TreeMapper, so it also checks the real response. The intervention tests reuse what it saves.
test('TreeMapper returns the interventions of the test project', async ({
  page,
}) => {
  test.setTimeout(RATE_LIMIT_MAX_WAIT + 120_000);
  await keepInterventionsResponse(page);

  const giveUpAt = Date.now() + RATE_LIMIT_MAX_WAIT;
  let captured = await loadInterventions(page);
  while (
    captured.status === 429 &&
    Date.now() + RATE_LIMIT_RETRY_DELAY < giveUpAt
  ) {
    await page.waitForTimeout(RATE_LIMIT_RETRY_DELAY);
    captured = await loadInterventions(page);
  }
  const { url, status, body } = captured;
  expect(status, `status of ${url}`).toBe(200);

  const envelope: InterventionsResponse = JSON.parse(body);
  // An unknown project also answers HTTP 200, and only the status in the body says 404.
  expect(envelope.statusCode, 'status in the response body').toBe(200);
  const interventions = envelope.data ?? [];
  expect(interventions.length, 'number of interventions').toBeGreaterThan(0);

  const incomplete = interventions.filter(
    ({ id, hid, type }) => !id || !hid || !type
  );
  expect(
    incomplete.map(({ id, hid }) => id ?? hid),
    'interventions without an id, hid or type'
  ).toEqual([]);
  // The map leaves out interventions without geometry, so some may lack it, but the intervention tests need at least one that has it.
  expect(
    interventions.some(({ geometry }) => geometry),
    'at least one intervention with geometry'
  ).toBe(true);

  saveInterventions(url, body);
});
