import type { ProfilePageType } from '../../../common/types/myForest';

import styles from './ForestProgress.module.scss';
import { calculateGraphSegmentLengths } from '../../../../utils/myForestUtils';
import { useMemo } from 'react';
import EditButton from './microComponents/EditButton';
import ProgressData from './microComponents/ProgressData';
import { clsx } from 'clsx';

export type ProgressDataType =
  | 'treesPlanted'
  | 'areaRestored'
  | 'areaConserved';

export interface ForestProgressItemProps {
  handleEditTargets: () => void;
  dataType: ProgressDataType;
  target: number;
  gift: number;
  personal: number;
  treemapper?: number;
  profilePageType: ProfilePageType;
}

const ForestProgressItem = ({
  handleEditTargets,
  dataType,
  target,
  gift,
  personal,
  treemapper = 0,
  profilePageType,
}: ForestProgressItemProps) => {
  const _getAchievedTarget = useMemo(
    () => calculateGraphSegmentLengths(target, gift + personal, treemapper),
    [target, gift, personal, treemapper]
  );

  return (
    <div className={clsx(styles.progressMainContainer, styles[dataType])}>
      {profilePageType === 'private' && (
        <EditButton
          handleEditTargets={handleEditTargets}
          target={target}
          dataType={dataType}
        />
      )}

      <ProgressData
        platformSegmentPercentage={Number(
          _getAchievedTarget.platformSegmentPercentage.toFixed(1)
        )}
        treemapperSegmentPercentage={Number(
          _getAchievedTarget.treemapperSegmentPercentage.toFixed(1)
        )}
        gift={Number(gift?.toFixed(1))}
        personal={Number(personal?.toFixed(1))}
        treemapper={treemapper}
        target={target}
        dataType={dataType}
      />
    </div>
  );
};

export default ForestProgressItem;
