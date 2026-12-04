import type { Page } from '@playwright/test';

import { test as base } from '@playwright/test';
import { test, expect } from '../../support/fixtures';
import { LOCALE, commonText } from '../../support/i18n';
import { allowSoftwareWebGL } from '../../support/map';
import { projectCards } from '../../support/projects/page';

// Acts like Chrome's "Not allowed to save data on your device" setting, where reading either storage area throws.
const blockBrowserStorage = (page: Page) =>
  page.addInitScript(() => {
    for (const area of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, area, {
        get() {
          throw new DOMException(
            'Access is denied for this document.',
            'SecurityError'
          );
        },
      });
    }
  });

const storageNotice = (page: Page) =>
  page.getByRole('heading', { name: commonText.storageBlockedTitle });

test('the app loads normally when browser storage is available', async ({
  page,
}) => {
  await allowSoftwareWebGL(page);
  await page.goto(`/${LOCALE}`);

  await expect(projectCards(page).first()).toBeVisible();
  await expect(storageNotice(page)).toHaveCount(0);
});

// The two hydration errors React reports when it swaps the server HTML for the notice, as worded in dev and as minified codes in production builds such as Vercel previews.
const EXPECTED_HYDRATION_ERRORS = [
  /^Hydration failed because the initial UI does not match/,
  /^There was an error while hydrating\. Because the error happened outside of a Suspense boundary/,
  /^Minified React error #(418|423);/,
];

const isExpectedHydrationError = (message: string) =>
  EXPECTED_HYDRATION_ERRORS.some((pattern) => pattern.test(message));

// Use plain Playwright test because blocked storage causes an expected hydration error. Any other page error still fails the test.
base(
  'the app shows a notice instead of crashing when browser storage is blocked',
  async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await blockBrowserStorage(page);

    await page.goto(`/${LOCALE}`);

    await expect(storageNotice(page)).toBeVisible();
    await expect(projectCards(page)).toHaveCount(0);
    expect(
      pageErrors.filter((message) => !isExpectedHydrationError(message)),
      'Unexpected errors in the page'
    ).toEqual([]);
  }
);
