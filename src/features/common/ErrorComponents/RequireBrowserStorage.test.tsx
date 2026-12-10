import type { ReactNode } from 'react';

import { Auth0Provider } from '@auth0/auth0-react';
import * as Sentry from '@sentry/nextjs';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import messages from '../../../../public/static/locales/en/common.json';
import RequireBrowserStorage from './RequireBrowserStorage';
import StorageBlocked from './StorageBlocked';

vi.mock('@sentry/nextjs', () => ({ captureMessage: vi.fn() }));

const blockStorage = () =>
  (['localStorage', 'sessionStorage'] as const).map((area) =>
    vi.spyOn(window, area, 'get').mockImplementation(() => {
      throw new DOMException(
        'Access is denied for this document.',
        'SecurityError'
      );
    })
  );

const renderWithIntl = (component: ReactNode) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      {component}
    </NextIntlClientProvider>
  );

// Same storage options as pages/_app.tsx, so the real Auth0 client reads storage as it does in the app.
const createAuth0App = () => (
  <Auth0Provider
    domain="auth.example.com"
    clientId="test-client"
    cacheLocation="localstorage"
    useRefreshTokens
  >
    <p>App content</p>
  </Auth0Provider>
);

const NOTICE_TITLE = 'Browser storage is blocked';

describe('RequireBrowserStorage', () => {
  it('renders the app and not the notice when storage is available', () => {
    renderWithIntl(
      <RequireBrowserStorage>{createAuth0App()}</RequireBrowserStorage>
    );

    expect(screen.getByText('App content')).toBeTruthy();
    expect(screen.queryByText(NOTICE_TITLE)).toBeNull();
  });

  it('crashes without the guard when storage is blocked, which is the bug it prevents', () => {
    blockStorage();
    // jsdom reports the expected render error to stderr unless the error event is handled.
    const silenceError = (event: ErrorEvent) => event.preventDefault();
    window.addEventListener('error', silenceError);

    expect(() => renderWithIntl(createAuth0App())).toThrow(/Access is denied/);
    window.removeEventListener('error', silenceError);
  });

  it('shows the notice and never creates the Auth0 client when storage is blocked', () => {
    blockStorage();

    renderWithIntl(
      <RequireBrowserStorage>{createAuth0App()}</RequireBrowserStorage>
    );

    expect(screen.getByRole('heading', { name: NOTICE_TITLE })).toBeTruthy();
    expect(screen.queryByText('App content')).toBeNull();
  });

  it('does not render its children at all when storage is blocked', () => {
    blockStorage();
    const App = vi.fn(() => null);

    renderWithIntl(
      <RequireBrowserStorage>
        <App />
      </RequireBrowserStorage>
    );

    expect(App).not.toHaveBeenCalled();
  });
});

describe('StorageBlocked', () => {
  it('shows the message without reading browser storage', () => {
    const storageGetters = blockStorage();

    renderWithIntl(<StorageBlocked />);

    expect(screen.getByRole('heading', { name: NOTICE_TITLE })).toBeTruthy();
    expect(
      screen.getByText(/This site needs browser storage to work/)
    ).toBeTruthy();
    storageGetters.forEach((getter) => expect(getter).not.toHaveBeenCalled());
  });

  it('sends one Sentry event that ignoreErrors does not drop', () => {
    renderWithIntl(<StorageBlocked />);

    expect(Sentry.captureMessage).toHaveBeenCalledExactlyOnceWith(
      'Browser storage blocked notice shown',
      expect.objectContaining({ fingerprint: ['storage-blocked-notice'] })
    );
    const [message] = vi.mocked(Sentry.captureMessage).mock.calls[0];
    expect(message).not.toMatch(/SecurityError|Access is denied/);
  });
});
