import { defineConfig, devices } from '@playwright/test';

// `??` keeps an empty string, which Playwright cannot use as a base URL. Falling back to the dev server instead would let CI test the wrong target.
if (process.env.PLAYWRIGHT_BASE_URL === '') {
  throw new Error(
    'PLAYWRIGHT_BASE_URL is empty. Unset it to use the local dev server, or set it to a deployed URL.'
  );
}

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';
const usesLocalDevServer = process.env.PLAYWRIGHT_BASE_URL === undefined;

const desktopChrome = { ...devices['Desktop Chrome'] };
const interventionSpecs = '**/intervention-*.spec.ts';

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // When the dev server compiles several pages at once, it can corrupt `.next/dev/prerender-manifest.json` and answer 500 to every page until restarted. One worker avoids that. A deployed preview can take parallel workers, but Playwright spreads only test files across them, so a single spec file still runs with 1 worker.
  workers: usesLocalDevServer ? 1 : undefined,
  // The dev server compiles each page on its first visit, which can take close to a minute. A deployed preview needs no such allowance.
  timeout: usesLocalDevServer ? 120_000 : 30_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    // Fixes the Accept-Language header, so the middleware sends `/` to `/en`.
    locale: 'en-US',
    trace: 'retain-on-failure',
    // Lets one machine use an installed, signed browser such as `msedge`, for example where Windows Smart App Control blocks Playwright's own Chromium. Unset, tests use Playwright's Chromium.
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  // TreeMapper allows only 10 interventions requests a minute per IP, fewer than the tests' page loads. So one setup test fetches them for real, and the intervention tests reuse its copy.
  projects: [
    {
      name: 'interventions-setup',
      testMatch: '**/interventions.setup.ts',
      use: desktopChrome,
    },
    {
      // Does not depend on the setup, so these tests still run when TreeMapper is down.
      name: 'chromium',
      testIgnore: interventionSpecs,
      use: desktopChrome,
    },
    {
      name: 'chromium-interventions',
      testMatch: interventionSpecs,
      dependencies: ['interventions-setup'],
      use: desktopChrome,
    },
  ],
  webServer: usesLocalDevServer
    ? {
        command: 'npm run dev',
        url: baseURL,
        reuseExistingServer: true,
        timeout: 180_000,
      }
    : undefined,
});
