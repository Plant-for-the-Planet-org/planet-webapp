import type { Page } from '@playwright/test';
import type { Geometry } from 'geojson';

import { existsSync, readFileSync } from 'node:fs';
import { test } from '../fixtures';
import { LOCALE } from '../i18n';
import { PROJECT } from '../testProject';
import {
  isInterventionsUrl,
  savedInterventionsFile,
} from './savedInterventions';

/** `hasShape` is false for a site without geometry, which the map leaves out. */
export type ProjectSite = { id: string; name: string; hasShape: boolean };
/** `id` is what the map holds, `hid` is what the URL and the panel show. */
export type ProjectIntervention = {
  id: string;
  hid: string;
  type: string;
  geometry: Geometry | null;
};

type ProjectResponse = {
  sites?: { properties: { id: string; name: string }; geometry: unknown }[];
};
/** TreeMapper's envelope, with only the fields the tests use. */
export type InterventionsResponse = {
  statusCode: number;
  data: ProjectIntervention[] | null;
};

// TreeMapper can be slow, so waits on intervention data allow more than the default Playwright timeout.
export const INTERVENTIONS_TIMEOUT = 30_000;

export const projectPath = (query = '') => `/${LOCALE}/${PROJECT.slug}${query}`;

const isProjectUrl = (url: URL) =>
  url.pathname.endsWith(`/app/projects/${PROJECT.slug}`);

/**
 * Resolves with the JSON of the first response whose URL matches, or rejects with its status if it fails, and passes the response on to the page unchanged.
 * Read in the route, not with `waitForResponse`, because Chrome can drop a large body from its cache before a test can read it.
 */
const captureJson = <T>(page: Page, matches: (url: URL) => boolean) =>
  new Promise<T>((resolve, reject) => {
    // Not awaited: the page requests this data only after it hydrates, long after the route is in place. Await the route here if a request ever starts earlier, such as during server rendering.
    void page.route(
      matches,
      async (route) => {
        try {
          const response = await route.fetch();
          if (response.ok()) resolve(await response.json());
          else
            reject(
              new Error(`${response.url()} answered ${response.status()}.`)
            );
          await route.fulfill({ response });
        } catch (error) {
          // The page can close mid-request when a test fails early.
          reject(error);
          await route.abort().catch(() => {});
        }
      },
      { times: 1 }
    );
  });

const openAndReadSites = async (page: Page, query: string) => {
  const projectJson = captureJson<ProjectResponse>(page, isProjectUrl);

  await page.goto(projectPath(query));

  const project = await projectJson;
  return (project.sites ?? []).map(
    (site): ProjectSite => ({
      id: site.properties.id,
      name: site.properties.name,
      hasShape: Boolean(site.geometry),
    })
  );
};

// The app shows the satellite map for a project with no interventions, so site tests get one to stay on the normal map. It is far from every site, so it never covers one.
const FAKE_INTERVENTION: ProjectIntervention = {
  id: 'e2e-fake-intervention',
  hid: 'E2EFAKE',
  type: 'single-tree-registration',
  geometry: { type: 'Point', coordinates: [0, 0] },
};

/**
 * Opens the project page with one fake intervention, and returns the project's sites as the page fetched them.
 * TreeMapper is never called, so site tests do not depend on it or use up its rate limit.
 * Staging data changes, so tests take ids and names from here instead of hard-coding them.
 */
export const openProject = async (page: Page, query = '') => {
  // Stays in place for every later page load in the test. The same goes for the route below.
  await page.route(isInterventionsUrl, (route) =>
    route.fulfill({
      json: {
        statusCode: 200,
        message: 'Interventions retrieved successfully',
        error: null,
        data: [FAKE_INTERVENTION],
        code: 'interventions_fetched',
      },
    })
  );
  return { sites: await openAndReadSites(page, query) };
};

/**
 * Like `openProject`, but the page gets the real interventions that `e2e/setup/interventions.setup.ts` saved at the start of the run.
 * `interventions()` waits until the page has asked for them.
 * Only the `chromium-interventions` project waits for that setup, so call this from an `intervention-*.spec.ts` file.
 */
export const openProjectWithInterventions = async (page: Page, query = '') => {
  // Without this check, a test in another project could still pass locally, where one worker happens to run the setup first, and then fail in CI.
  const { name, dependencies } = test.info().project;
  if (!dependencies.includes('interventions-setup')) {
    throw new Error(
      `The ${name} project does not wait for interventions-setup, so it cannot use openProjectWithInterventions. Name the spec file intervention-*.spec.ts, or use openProject.`
    );
  }

  let resolveFile: (file: string) => void;
  let rejectFile: (error: Error) => void;
  const servedFile = new Promise<string>((resolve, reject) => {
    resolveFile = resolve;
    rejectFile = reject;
  });
  // Not every test calls `interventions()`, so a missing file must not also fail the test as an unhandled rejection.
  servedFile.catch(() => {});

  await page.route(isInterventionsUrl, async (route) => {
    const file = savedInterventionsFile(route.request().url());
    if (!existsSync(file)) {
      rejectFile(
        new Error(
          `${file} is missing. The interventions-setup project saves it, so do not use --no-deps, and in UI mode run that project first.`
        )
      );
      await route.abort();
      return;
    }
    await route.fulfill({ path: file, contentType: 'application/json' });
    resolveFile(file);
  });

  const sites = await openAndReadSites(page, query);

  const interventions = async (): Promise<ProjectIntervention[]> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () =>
          reject(
            new Error(
              'The page never loaded interventions. Check that TREEMAPPER_URL is set for this environment.'
            )
          ),
        INTERVENTIONS_TIMEOUT
      );
    });
    try {
      const file = await Promise.race([servedFile, timeout]);
      const body: InterventionsResponse = JSON.parse(
        readFileSync(file, 'utf8')
      );
      return (body.data ?? []).map(({ id, hid, type, geometry }) => ({
        id,
        hid,
        type,
        geometry,
      }));
    } finally {
      clearTimeout(timer);
    }
  };

  return { sites, interventions };
};
