import { useTranslations } from 'next-intl';
import styles from './StorageBlocked.module.scss';

/**
 * Shown instead of the app when the browser blocks site storage.
 *
 * It renders outside Auth0, the stores and Layout, which all read storage, so it must not use anything that touches storage either.
 */
export default function StorageBlocked() {
  const t = useTranslations('Common');

  return (
    <main className={styles.container}>
      <h1 className={styles.title}>{t('storageBlockedTitle')}</h1>
      <p className={styles.message}>{t('storageBlockedMessage')}</p>
    </main>
  );
}
