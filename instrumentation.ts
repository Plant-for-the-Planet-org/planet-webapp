import * as Sentry from '@sentry/nextjs';

export async function register() {
  // Same init for both runtimes; this app has no runtime-specific Sentry needs.
  if (
    process.env.NEXT_RUNTIME === 'nodejs' ||
    process.env.NEXT_RUNTIME === 'edge'
  ) {
    Sentry.init({
      enabled: process.env.NODE_ENV === 'production',
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      // Keep in sync with instrumentation-client.ts, which explains these choices.
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpBodies: [],
        stackFrameVariables: false,
        databaseQueryData: false,
      },
    });
  }
}

// Next.js calls this for server errors from v15 onward, so it is active on our Next 16.
export const onRequestError = Sentry.captureRequestError;
