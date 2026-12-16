import type { ChangeEvent } from 'react';
import type { APIError, SerializedError } from '@planet-sdk/common';

import { useState } from 'react';
import styles from './DeleteProfile.module.scss';
import CustomModal from '../../../common/Layout/CustomModal';
import { useTranslations } from 'next-intl';
import { Button, TextField } from '@mui/material';
import StyledForm from '../../../common/Layout/StyledForm';
import { handleError } from '@planet-sdk/common';
import { useApi } from '../../../../hooks/useApi';
import useLocalizedPath from '../../../../hooks/useLocalizedPath';
import { useRouter } from 'next/router';
import { useAuthSession } from '../../../../hooks/useAuthSession';
import { useUserStore, useErrorHandlingStore } from '../../../../stores';

type DeleteBlocker = 'subscriptions' | 'planetCash';

export default function DeleteProfileForm() {
  const { logoutUser } = useAuthSession();
  const tCommon = useTranslations('Common');
  const router = useRouter();
  const { localizedPath } = useLocalizedPath();
  const { deleteApiAuthenticated } = useApi();
  // local state
  const [isUploadingData, setIsUploadingData] = useState(false);
  const [blocker, setBlocker] = useState<DeleteBlocker | null>(null);
  const [canDeleteAccount, setCanDeleteAccount] = useState(false);
  // store: state
  const userEmail = useUserStore((state) => state.userProfile?.email);
  // store: action
  const setErrors = useErrorHandlingStore((state) => state.setErrors);

  const handleChange = (e: ChangeEvent<{}>) => {
    e.preventDefault();
  };
  const handleDeleteAccount = async () => {
    setIsUploadingData(true);
    try {
      await deleteApiAuthenticated('/app/profile');
      setIsUploadingData(false);
      logoutUser(`${window.location.origin}/`);
    } catch (err) {
      setIsUploadingData(false);
      const serializedErrors = handleError(err as APIError);
      const _serializedErrors: SerializedError[] = [];

      for (const error of serializedErrors) {
        switch (error.message) {
          case 'active_subscriptions':
            setBlocker('subscriptions');
            break;

          case 'planet_cash_balance':
            setBlocker('planetCash');
            break;

          default:
            _serializedErrors.push(error);
            break;
        }
      }

      setErrors(_serializedErrors);
    }
  };
  const handleShowBlocker = () => {
    const path =
      blocker === 'planetCash' ? '/profile/planetcash' : '/profile/recurrency';
    setBlocker(null);
    router.push(localizedPath(path));
  };

  const closeModal = () => {
    setBlocker(null);
    setCanDeleteAccount(false);
  };

  return blocker === null ? (
    <StyledForm>
      <div className="inputContainer">
        <p>
          {tCommon('deleteAccountMessage', {
            delete: 'Delete',
          })}
        </p>
        <p>{tCommon('alternativelyEditProfile')}</p>
        <TextField
          // placeholder={tCommon('deleteAccount')}
          label={tCommon('deleteAccountLabel', { delete: 'Delete' })}
          type="text"
          variant="outlined"
          name="addTarget"
          onCut={handleChange}
          onCopy={handleChange}
          onPaste={handleChange}
          onChange={(e) => {
            if (e.target.value === 'Delete') {
              setCanDeleteAccount(true);
            } else {
              setCanDeleteAccount(false);
            }
          }}
        ></TextField>
        <p>{tCommon('deleteAccountConsent')}</p>
        <p>
          <strong>{tCommon('deleteCondition')}</strong>
        </p>
        <p className={styles.deleteModalWarning}>
          {tCommon('deleteIrreversible', {
            email: userEmail ?? '',
          })}
        </p>
      </div>

      <Button
        variant="contained"
        className="formButton"
        disabled={!canDeleteAccount}
        onClick={() => handleDeleteAccount()}
        color="error"
      >
        {isUploadingData ? (
          <div className={'spinner'}></div>
        ) : (
          tCommon('delete')
        )}
      </Button>
    </StyledForm>
  ) : (
    <CustomModal
      isOpen
      handleContinue={handleShowBlocker}
      handleCancel={closeModal}
      continueButtonText={
        blocker === 'planetCash'
          ? tCommon('showPlanetCash')
          : tCommon('showSubscriptions')
      }
      cancelButtonText={tCommon('cancel')}
      modalTitle={
        blocker === 'planetCash'
          ? tCommon('planetCashBalanceModalTitle')
          : tCommon('modalTitle')
      }
      modalSubtitle={
        blocker === 'planetCash'
          ? tCommon('planetCashBalanceModalSubtitle')
          : tCommon('modalSubtitle')
      }
    />
  );
}
