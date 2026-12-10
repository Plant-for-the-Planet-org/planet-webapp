import * as Sentry from '@sentry/nextjs';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import styles from './StorageBlocked.module.scss';

/**
 * Shown instead of the app when the browser blocks site storage.
 *
 * It renders outside Auth0, the stores and Layout, which all read storage, so it must not use anything that touches storage either.
 */
export default function StorageBlocked() {
  const t = useTranslations('Common');

  useEffect(() => {
    // The blocked e2e test runs on every Vercel preview, so skip those to keep the count to real visitors.
    if (window.location.hostname.endsWith('.vercel.app')) return;

    // The fixed fingerprint groups every event into one Sentry issue, so its event count is the number of notice views. The text must not match "SecurityError" or "Access is denied" in ignoreErrors, or Sentry drops it.
    Sentry.captureMessage('Browser storage blocked notice shown', {
      level: 'info',
      tags: { storage_blocked: 'true' },
      fingerprint: ['storage-blocked-notice'],
    });
  }, []);

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>{t('storageBlockedTitle')}</h1>
      <p className={styles.message}>{t('storageBlockedMessage')}</p>
    </main>
  );
}
