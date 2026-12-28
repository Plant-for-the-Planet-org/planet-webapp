import type { EmotionCache } from '@emotion/react';
import type { ReactElement, ReactNode } from 'react';
import type { AppProps } from 'next/app';
import type { Tenant } from '@planet-sdk/common/build/types/tenant';
import type { AbstractIntlMessages } from 'next-intl';
import type { NextPage } from 'next';
import type { AppState } from '@auth0/auth0-react';

import CssBaseline from '@mui/material/CssBaseline';
import { CacheProvider } from '@emotion/react';
import createEmotionCache from '../src/createEmotionCache';
import { useEffect, useState } from 'react';
import TagManager from 'react-gtm-module';
import Router from 'next/router';
import { Auth0Provider } from '@auth0/auth0-react';
import '../src/theme/global.scss';
// After global.scss on purpose: on equal specificity the later sheet wins, so
// Tailwind utilities take precedence over the legacy global styles.
import '../src/styles/globals.css';
import ThemeProvider from '../src/theme/themeContext';
import { useRouter } from 'next/router';
import { browserNotCompatible } from '../src/utils/browserCheck';
import BrowserNotSupported from '../src/features/common/ErrorComponents/BrowserNotSupported';
import dynamic from 'next/dynamic';
import { ThemeProvider as MuiThemeProvider } from '@mui/material';
import materialTheme from '../src/theme/themeStyles';
import { NextIntlClientProvider } from 'next-intl';
import { StoreInitializer } from '../src/features/common/StoreInitializer/StoreInitializer';

const Layout = dynamic(() => import('../src/features/common/Layout'), {
  ssr: false,
});

const onRedirectCallback = (appState?: AppState) => {
  // Login flows save the return page in localStorage.redirectLink, and /login sends the user there; no flow passes appState.returnTo today, so this callback does not navigate.
  // Auth0 v2 always passes an appState object (it sets response_type), so check returnTo, not appState. Navigating to '/' without a returnTo would unmount /login before it reads redirectLink.
  if (appState?.returnTo) Router.replace(appState.returnTo);
};

// Client-side cache, shared for the whole session of the user in the browser.
const clientSideEmotionCache = createEmotionCache();

export type NextPageWithLayout<P = PageComponentProps, IP = P> = NextPage<
  P,
  IP
> & {
  getLayout?: (
    page: ReactElement,
    pageComponentProps: PageComponentProps
  ) => ReactNode;
};

type AppPropsWithLayout = Omit<AppProps, 'pageProps'> & {
  Component: NextPageWithLayout;
  emotionCache?: EmotionCache;
  pageProps: PageProps;
};

export type PageProps = {
  tenantConfig: Tenant;
  messages?: AbstractIntlMessages;
  [key: string]: any;
};

export type PageComponentProps = {
  pageProps: PageProps;
  isMobile: boolean;
};

const PlanetWeb = ({
  Component,
  pageProps,
  emotionCache = clientSideEmotionCache,
}: AppPropsWithLayout) => {
  const router = useRouter();
  const { tenantConfig } = pageProps;
  const [isBrowserIncompatible, setIsBrowserIncompatible] = useState(false);
  const locale = (router.query?.locale as string) ?? 'en';

  useEffect(() => {
    if (
      process.env.NODE_ENV !== 'production' &&
      process.env.VERCEL_URL &&
      process.env.VERCEL_URL !== window.location.hostname
    ) {
      router.replace(`https://${process.env.VERCEL_URL}`);
    }
  }, [router]);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_GA_TRACKING_ID) {
      TagManager.initialize({ gtmId: process.env.NEXT_PUBLIC_GA_TRACKING_ID });
    }
  }, []);

  useEffect(() => {
    setIsBrowserIncompatible(browserNotCompatible());
  }, []);

  // `_document` sets `<html lang>` at SSR and on every full load, including language switches. This effect is purely defensive: it would re-sync lang if the locale ever changed without a document render, which doesn't happen today. Its `router.isReady` guard avoids overwriting the SSR value in Next's static case where query can be empty pre-hydration.
  useEffect(() => {
    if (!router.isReady) return;
    document.documentElement.lang = locale;
  }, [locale, router.isReady]);

  if (isBrowserIncompatible) {
    return <BrowserNotSupported />;
  }

  if (!tenantConfig) {
    return null;
  }

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 481;

  const pageComponentProps = {
    pageProps,
    isMobile,
  };

  const getLayout = Component.getLayout ?? ((page) => page);
  const pageContent = getLayout(
    <Component {...pageComponentProps} />,
    pageComponentProps
  );

  const domain = process.env.AUTH0_CUSTOM_DOMAIN;

  if (!domain) {
    throw new Error('AUTH0_CUSTOM_DOMAIN is not configured');
  }

  const clientId =
    tenantConfig.config?.auth0ClientId || process.env.AUTH0_CLIENT_ID;

  if (!clientId) {
    throw new Error('AUTH0_CLIENT_ID is not configured');
  }

  return (
    <NextIntlClientProvider locale={locale} messages={pageProps.messages}>
      <CacheProvider value={emotionCache}>
        <Auth0Provider
          domain={domain}
          clientId={clientId}
          // audience must stay inside authorizationParams: v2 ignores a top-level audience prop without any warning, and the API then rejects the tokens.
          authorizationParams={{
            redirect_uri:
              typeof window !== 'undefined' ? window.location.origin : '',
            audience: 'urn:plant-for-the-planet',
          }}
          cacheLocation={'localstorage'}
          onRedirectCallback={onRedirectCallback}
          useRefreshTokens={true}
          // v2 defaults this to false. With true, a missing or refused refresh token gets a new token through a hidden iframe instead of a full login redirect. Keep it: Auth0 rotates refresh tokens, so refused ones keep happening.
          useRefreshTokensFallback={true}
        >
          <StoreInitializer isMobile={isMobile} tenantConfig={tenantConfig} />
          <ThemeProvider>
            <MuiThemeProvider theme={materialTheme}>
              <CssBaseline />
              <Layout>{pageContent}</Layout>
            </MuiThemeProvider>
          </ThemeProvider>
        </Auth0Provider>
      </CacheProvider>
    </NextIntlClientProvider>
  );
};

export default PlanetWeb;
