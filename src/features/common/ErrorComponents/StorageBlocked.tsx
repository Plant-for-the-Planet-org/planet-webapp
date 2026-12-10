import * as Sentry from '@sentry/nextjs';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect } from 'react';
import CookieIcon from '../../../../public/assets/images/icons/CookieIcon';
import styles from './StorageBlocked.module.scss';

/**
 * Shown instead of the app when the browser blocks site storage.
 *
 * It renders outside Auth0, the stores and Layout, which all read storage, so it must not use anything that touches storage either.
 */
export default function StorageBlocked() {
  const t = useTranslations('Common');
  const locale = useLocale();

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
      <div className={styles.icon} aria-hidden="true">
        <CookieIcon width={32} height={32} />
      </div>
      <h1 className={styles.title}>{t('storageBlockedTitle')}</h1>
      <p className={styles.message}>{t('storageBlockedMessage')}</p>
      <p className={styles.message}>
        {t.rich('storageBlockedHelp', {
          privacyLink: (chunks) => (
            <a href={`https://pp.eco/legal/${locale}/privacy`}>{chunks}</a>
          ),
        })}
      </p>
      <button
        type="button"
        className={styles.reloadButton}
        onClick={() => window.location.reload()}
      >
        {t('storageBlockedReload')}
      </button>
    </main>
  );
}
