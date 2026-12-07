import type { APIError } from '@planet-sdk/common';
import type { Subscription } from '../../common/types/payments';

import { useContext, useId, useState, useEffect } from 'react';
import { ThemeContext } from '../../../theme/themeContext';
import styles from './AccountHistory.module.scss';
import { useLocale, useTranslations } from 'next-intl';
import GreenRadio from '../../common/InputTypes/GreenRadio';
import Close from '../../../../public/assets/images/icons/headerIcons/Close';
import IconButton from '../../common/IconButton';
import {
  CircularProgress,
  RadioGroup,
  FormControl,
  Fade,
  Modal,
  FormControlLabel,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { handleError } from '@planet-sdk/common';
import { useApi } from '../../../hooks/useApi';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import { useErrorHandlingStore } from '../../../stores/errorHandlingStore';
import { localeMapForDate } from '../../../utils/language/getLanguageName';

interface PauseModalProps {
  pauseModalOpen: boolean;
  handlePauseModalClose: () => void;
  record: Subscription;
  fetchRecurrentDonations: (next?: boolean | undefined) => void;
}
type PauseType = 'custom-date' | 'infinite';
type PauseSubscriptionApiPayload = {
  pauseType: PauseType;
  pauseUntil: string | null | undefined;
};

export const PauseModal = ({
  pauseModalOpen,
  handlePauseModalClose,
  record,
  fetchRecurrentDonations,
}: PauseModalProps) => {
  const { theme } = useContext(ThemeContext);
  const { putApiAuthenticated } = useApi();
  const t = useTranslations('Me');
  const tCommon = useTranslations('Common');
  const locale = useLocale();
  // local state
  const [option, setOption] = useState<string>();
  const [showCalender, setShowCalender] = useState(false);
  const [date, setdate] = useState<Date | null>(
    new Date(new Date(record?.currentPeriodEnd).valueOf() + 1000 * 3600 * 24)
  );
  const [disabled, setDisabled] = useState(false);
  // store
  const setErrors = useErrorHandlingStore((state) => state.setErrors);
  // Names and describes the dialog using its visible title and note
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    setdate(
      new Date(new Date(record?.currentPeriodEnd).valueOf() + 1000 * 3600 * 24)
    );
  }, [record?.currentPeriodEnd]);

  useEffect(() => {
    setDisabled(false);
  }, [pauseModalOpen]);

  const pauseDonation = async () => {
    setDisabled(true);
    const payload = {
      pauseType: (option === 'pauseForMonth' || option === 'pauseUntilDate'
        ? 'custom-date'
        : 'infinite') as PauseType,
      pauseUntil:
        option == 'pauseForMonth' || option == 'pauseUntilDate'
          ? date?.toISOString().split('T')[0]
          : null, // only if pauseType='custom-date'
    };

    try {
      await putApiAuthenticated<Subscription, PauseSubscriptionApiPayload>(
        `/app/subscriptions/${record.id}`,
        {
          queryParams: { scope: 'pause' },
          payload,
        }
      );
      handlePauseModalClose();
      fetchRecurrentDonations();
    } catch (err) {
      handlePauseModalClose();
      setErrors(handleError(err as APIError));
    }
  };
  return (
    <Modal
      className={'modalContainer' + ' ' + theme}
      open={pauseModalOpen}
      onClose={handlePauseModalClose}
      closeAfterTransition
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade in={pauseModalOpen}>
        <div
          className={styles.manageDonationModal}
          // Uses alertdialog so screen readers also read the note on open
          role="alertdialog"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
        >
          <div style={{ marginBottom: '10px' }} />
          <div className={styles.modalTexts}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                width: '100%',
              }}
            >
              <h4 id={titleId}>{t('pauseDonationConfirmation')}</h4>
              <IconButton
                label={`${tCommon('close')} ${t('pauseDonationConfirmation')}`}
                onClick={handlePauseModalClose}
                className={styles.headerCloseIcon}
              >
                <Close color={'#4d5153'} />
              </IconButton>
            </div>
            <div className={styles.note} id={descriptionId}>
              <p>{t('pauseDonationDescription')}</p>
            </div>
          </div>
          <FormControl variant="standard" component="fieldset">
            <RadioGroup
              aria-label="date"
              name="date"
              value={option}
              onChange={(event) => {
                setOption(event.target.value);
                if (event.target.value === 'pauseUntilDate') {
                  setShowCalender(true);
                } else {
                  setShowCalender(false);
                }
              }}
              className={styles.radioButtonGrid}
            >
              {/* {new Date(record?.currentPeriodEnd).getMonth()==new Date().getMonth()?(<FormControlLabel
                key={1}
                value={'pauseForMonth'}
                control={<GreenRadio />}
                label={'Pause For Current Month'}
              />):[]} */}
              <FormControlLabel
                key={2}
                value={'pauseUntilResume'}
                control={<GreenRadio />}
                label={t('pauseUntilResume')}
              />
              <FormControlLabel
                key={3}
                value={'pauseUntilDate'}
                control={<GreenRadio />}
                label={t('pauseUntilDate')}
              />
            </RadioGroup>
            {showCalender ? (
              <>
                <LocalizationProvider
                  dateAdapter={AdapterDateFns}
                  adapterLocale={
                    localeMapForDate[locale] || localeMapForDate['en']
                  }
                >
                  <DateCalendar
                    value={date}
                    onChange={(value) => {
                      setdate(value);
                    }}
                    minDate={
                      new Date(
                        new Date(record?.currentPeriodEnd).valueOf() +
                          1000 * 3600 * 24
                      )
                    }
                    disablePast={true}
                  />
                </LocalizationProvider>
                <p className={styles.pauseNote}>{t('pauseNote')}</p>
              </>
            ) : (
              []
            )}
          </FormControl>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={() => pauseDonation()}
              className={styles.submitButton}
              disabled={disabled}
              style={{ minWidth: '20px', marginTop: '30px' }}
            >
              {disabled ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'center',
                  }}
                >
                  {t('pausingDonation')}
                  <div style={{ marginLeft: '5px' }}>
                    <CircularProgress color="inherit" size={15} />
                  </div>
                </div>
              ) : (
                t('save')
              )}
            </button>
          </div>
        </div>
      </Fade>
    </Modal>
  );
};
