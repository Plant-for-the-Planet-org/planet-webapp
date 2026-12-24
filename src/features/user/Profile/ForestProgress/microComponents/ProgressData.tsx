import type { ProgressDataType } from '../ForestProgressItem';

import {
  TreesPlantedIcon,
  AreaRestoredIcon,
  ConservedAreaIcon,
} from '../../../../../../public/assets/images/icons/ProgressBarIcons';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { clsx } from 'clsx';
import styles from '../ForestProgress.module.scss';
import StackedBarGraph from './StackedBarGraph';

export interface ProgressDataProps {
  platformSegmentPercentage: number;
  treemapperSegmentPercentage: number;
  gift: number;
  personal: number;
  treemapper: number;
  dataType: ProgressDataType;
  target: number;
}

const ForestProgressIcon = ({ dataType }: { dataType: ProgressDataType }) => {
  switch (dataType) {
    case 'treesPlanted':
      return <TreesPlantedIcon width={19} />;
    case 'areaRestored':
      return <AreaRestoredIcon width={17} />;
    case 'areaConserved':
      return <ConservedAreaIcon width={13} />;
  }
};

const ProgressData = ({
  platformSegmentPercentage,
  treemapperSegmentPercentage,
  gift,
  personal,
  treemapper,
  dataType,
  target,
}: ProgressDataProps) => {
  const tProfile = useTranslations('Profile.progressBar');
  const totalAchievement = gift + personal + treemapper;

  const graphLabel = useMemo(() => {
    const isTargetSet = target > 0;
    const targetAchievedUnit = Number.isInteger(totalAchievement)
      ? totalAchievement
      : totalAchievement.toFixed(1);

    switch (dataType) {
      case 'treesPlanted':
        return isTargetSet
          ? tProfile('treePlantedAgainstTarget', {
              count: targetAchievedUnit,
              total: target,
            })
          : tProfile('treePlanted', {
              count: targetAchievedUnit,
            });

      case 'areaRestored':
        return isTargetSet
          ? tProfile('restoredAreaAgainstTarget', {
              count: targetAchievedUnit,
              unit: target,
            })
          : tProfile('restoredArea', {
              unit: targetAchievedUnit,
            });

      case 'areaConserved':
        return isTargetSet
          ? tProfile('conservedAreaAgainstTarget', {
              count: targetAchievedUnit,
              unit: target,
            })
          : tProfile('conservedArea', {
              unit: targetAchievedUnit,
            });

      default:
        return '';
    }
  }, [dataType, target, totalAchievement, tProfile]);

  // Past the target, the full bar stands for everything achieved, so the marker moves left to where the target was reached.
  const targetPosition =
    target > 0 ? (target / Math.max(target, totalAchievement)) * 100 : 0;
  // The legend shares a row with the marker, so it takes the wider side of it.
  const isLegendBeforeMarker = targetPosition >= 50;
  const legendWidth = isLegendBeforeMarker
    ? targetPosition
    : 100 - targetPosition;

  const graphProps = {
    platformSegmentPercentage,
    treemapperSegmentPercentage,
    totalAchievement,
    targetPosition,
    target,
  };

  const isGiftAvailable = gift !== undefined && gift > 0;
  const giftLabel = tProfile('totalGiftFromCommunity', {
    quantity: gift,
  });

  return (
    <div className={styles.progressContainer}>
      <div className={styles.statisticsMainContainer}>
        <div className={styles.iconContainer}>
          <ForestProgressIcon dataType={dataType} />
        </div>
        <div className={styles.statisticsContainer}>
          <div className={styles.stat}>{graphLabel}</div>
          <StackedBarGraph {...graphProps} />
          {(isGiftAvailable || treemapper > 0) && (
            <div
              className={clsx(styles.sources, {
                [styles.afterMarker]: target > 0 && !isLegendBeforeMarker,
              })}
              style={{ maxWidth: `calc(${legendWidth}% - 16px)` }}
            >
              {treemapper > 0 && (
                <span className={styles.treemapperSource}>
                  {tProfile('totalFromTreemapper', { quantity: treemapper })}
                </span>
              )}
              {isGiftAvailable && <span>{giftLabel}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressData;
