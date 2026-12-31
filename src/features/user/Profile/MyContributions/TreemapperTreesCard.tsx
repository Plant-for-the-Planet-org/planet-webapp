import { useLocale, useTranslations } from 'next-intl';
import format from 'date-fns/format';
import { localeMapForDate } from '../../../../utils/language/getLanguageName';
import ItemImage from './ItemImage';
import styles from './MyContributions.module.scss';

interface Props {
  treeCount: number;
  lastRegisteredAt: string | null;
}

const TreemapperTreesCard = ({ treeCount, lastRegisteredAt }: Props) => {
  const t = useTranslations('Profile.myContributions');
  const locale = useLocale();

  const lastRegistered = lastRegisteredAt
    ? t('treemapperLastRegistered', {
        date: format(new Date(lastRegisteredAt), 'PP', {
          locale: localeMapForDate[locale] || localeMapForDate['en'],
        }),
      })
    : null;

  return (
    <article className={styles.registrationItemCard}>
      <div className={styles.cardContent}>
        <ItemImage />
        <div className={styles.itemInfo}>
          <div className={styles.registrationSummary}>
            <div className={styles.registeredTreeCount}>
              {t('treesRegisteredHeadline', { count: treeCount })}
            </div>
            <div className={styles.registrationInfo}>
              {[t('treemapperLabel'), lastRegistered]
                .filter(Boolean)
                .join('  •  ')}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default TreemapperTreesCard;
