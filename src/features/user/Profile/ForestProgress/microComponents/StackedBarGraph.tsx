import type { ProgressDataProps } from './ProgressData';

import { Flag } from 'lucide-react';
import { useTranslations } from 'next-intl';
import styles from '../ForestProgress.module.scss';

type StackedBarGraphProps = Pick<
  ProgressDataProps,
  'platformSegmentPercentage' | 'treemapperSegmentPercentage' | 'target'
> & { totalAchievement: number; targetPosition: number };

const StackedBarGraph = ({
  platformSegmentPercentage,
  treemapperSegmentPercentage,
  totalAchievement,
  targetPosition,
  target,
}: StackedBarGraphProps) => {
  const tProfile = useTranslations('Profile.progressBar');
  const calculateTotalPercentage = () => {
    if (target <= 0) return null;

    const totalPercentage = (totalAchievement / target) * 100;
    return Number.isInteger(totalPercentage)
      ? totalPercentage
      : Number(totalPercentage.toFixed(1));
  };

  const totalAchievedPercentage = calculateTotalPercentage();
  const targetLabel = tProfile('targetMarker', { target });

  return (
    <div className={styles.graphMainContainer}>
      <div className={styles.barWithTarget}>
        <div className={styles.barContainer}>
          <div
            style={{
              width: `${platformSegmentPercentage}%`,
            }}
            className={styles.platformPercentageBar}
          ></div>
          <div
            style={{
              width: `${treemapperSegmentPercentage}%`,
            }}
            className={styles.treemapperPercentageBar}
          ></div>
        </div>
        {target > 0 && (
          <div
            className={styles.targetMarker}
            style={{ left: `${targetPosition}%` }}
            role="img"
            aria-label={targetLabel}
            title={targetLabel}
          >
            <Flag size={16} strokeWidth={2.5} fill="currentColor" aria-hidden />
          </div>
        )}
      </div>
      {totalAchievedPercentage !== null && (
        <div>{`${totalAchievedPercentage}%`}</div>
      )}
    </div>
  );
};

export default StackedBarGraph;
