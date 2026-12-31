import type { Review } from '@planet-sdk/common/build/types/project/common';

import styles from '../styles/ProjectSnippet.module.scss';
import VerifiedIcon from '@mui/icons-material/Verified';
import { getProjectPDFUrl } from '../../../../utils/getImageURL';
import parse from 'date-fns/parse';
import format from 'date-fns/format';
import { localeMapForDate } from '../../../../utils/language/getLanguageName';
import { useLocale, useTranslations } from 'next-intl';
import themeProperties from '../../../../theme/themeProperties';

interface Props {
  projectReviews: Review[] | undefined;
}

export default function TopProjectReports({ projectReviews }: Props) {
  const t = useTranslations('Common');
  const locale = useLocale();
  const displayDate = (date: string) => {
    return format(parse(date, 'MM-yyyy', new Date()), 'LLLL yyyy', {
      locale: localeMapForDate[locale] || localeMapForDate['en'],
    });
  };
  return (
    <>
      <div className={styles.reports_container}>
        <VerifiedIcon
          sx={{ color: themeProperties.designSystem.colors.warmBlue }}
        />
        <div className={styles.reports_description}>
          {projectReviews?.map((review) => (
            <div key={review.id}>
              <p id="child-modal-description">
                {t.rich('reviewInfo', {
                  reviewMonth: displayDate(review.issueMonth),
                  standardsLink: (chunks) => (
                    <a
                      target="_blank"
                      href={t('standardsLink')}
                      rel="noreferrer"
                      className="planet-links"
                      style={{ fontWeight: 400 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {chunks}
                    </a>
                  ),
                })}
              </p>
              <a
                target="_blank"
                rel="noopener noreferrer"
                className="planet-links"
                href={getProjectPDFUrl('projectReview', review)}
                onClick={(e) => e.stopPropagation()}
              >
                {t('viewReport')}
              </a>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
