import type { ReactElement } from 'react';
import type { APIError, Certificate } from '@planet-sdk/common';
import type {
  CertificateScopeProjects,
  ProjectCertificatesProps,
} from '../../../common/types/project';

import { useEffect, useState, useCallback } from 'react';
import styles from './../StepForm.module.scss';
import { useForm, Controller } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { useDropzone } from 'react-dropzone';
import PDFRed from '../../../../../public/assets/images/icons/manageProjects/PDFRed';
import { getProjectPDFUrl } from '../../../../utils/getImageURL';
import TrashIcon from '../../../../../public/assets/images/icons/manageProjects/Trash';
import { localeMapForDate } from '../../../../utils/language/getLanguageName';
import { MobileDatePicker as MuiDatePicker } from '@mui/x-date-pickers/MobileDatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { Alert, TextField, Button, FormControlLabel } from '@mui/material';
import { handleError } from '@planet-sdk/common';
import { parseApiError } from '../../../../utils/parseApiError';
import InlineFormDisplayGroup from '../../../common/Layout/Forms/InlineFormDisplayGroup';
import { useApi } from '../../../../hooks/useApi';
import NewToggleSwitch from '../../../common/InputTypes/NewToggleSwitch';
import { useErrorHandlingStore } from '../../../../stores/errorHandlingStore';

type CertificateApiPayload = {
  issueDate: number;
  certifierName: string;
  pdfFile: string;
};

function ProjectCertificates({
  projectGUID,
  token,
  setIsUploadingData,
  locale,
}: ProjectCertificatesProps): ReactElement {
  const t = useTranslations('ManageProjects');
  const { postApiAuthenticated, getApiAuthenticated, deleteApiAuthenticated } =
    useApi();
  const {
    control,
    setValue,
    formState: { errors },
    watch,
    getValues,
  } = useForm({ mode: 'all' });
  const certifierName = watch('certifierName');
  // local state
  const [uploadedFiles, setUploadedFiles] = useState<Certificate[]>([]);
  const [showForm, setShowForm] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | undefined>(
    undefined
  );
  const [isCertified, setIsCertified] = useState<boolean>(true);
  const [showToggle, setShowToggle] = useState<boolean>(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  // store
  const setErrors = useErrorHandlingStore((state) => state.setErrors);

  const onSubmit = async (pdf: string) => {
    const { issueDate, certifierName } = getValues();
    setIsUploadingData(true);
    const certificatePayload: CertificateApiPayload = {
      issueDate: issueDate.getFullYear(),
      certifierName: certifierName,
      pdfFile: pdf,
    };

    try {
      const res = await postApiAuthenticated<
        Certificate,
        CertificateApiPayload
      >(`/app/projects/${projectGUID}/certificates`, {
        payload: certificatePayload,
      });
      let newUploadedFiles = uploadedFiles;

      if (newUploadedFiles === undefined) {
        newUploadedFiles = [];
      }

      newUploadedFiles.push(res);
      setUploadedFiles(newUploadedFiles);
      setValue('certifierName', '', { shouldDirty: false });
      setIsUploadingData(false);
      setShowForm(false);
      setErrorMessage('');
    } catch (err) {
      setIsUploadingData(false);
      setErrors(handleError(err as APIError));
    }
  };

  const onDrop = useCallback(
    (acceptedFiles) => {
      acceptedFiles.forEach((file: File) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onabort = () => console.log('file reading was aborted');
        reader.onerror = () => console.log('file reading has failed');
        reader.onload = (event) => {
          if (typeof event.target?.result === 'string')
            onSubmit(event.target?.result);
        };
      });
    },
    [uploadedFiles]
  );

  useEffect(() => {
    // Fetch certificates of the project

    const fetchCertificates = async () => {
      try {
        const result = await getApiAuthenticated<CertificateScopeProjects>(
          `/app/profile/projects/${projectGUID}`,
          { queryParams: { _scope: 'certificates' } }
        );
        setShowForm(false);
        setShowToggle(false);
        setUploadedFiles(result.certificates);
        setLoadFailed(false);
      } catch (err) {
        // Staying put with an error beats navigating away: an empty list looks like the certificates are gone.
        setErrors(parseApiError(err as APIError));
        setLoadFailed(true);
        setShowToggle(true);
        setIsCertified(false);
        setShowForm(true);
      }
    };
    if (projectGUID && token) {
      fetchCertificates();
    }
  }, [projectGUID, retryCount]);

  const { getRootProps, getInputProps } = useDropzone({
    accept: '.pdf',
    multiple: false,
    maxSize: 10485760,
    onDropAccepted: onDrop,
    onDrop: () => {
      console.log('uploading');
    },
    onDropRejected: (err) => {
      if (err[0].errors[0].code === 'file-too-large') {
        setErrorMessage(t('fileSizeLimit'));
      } else if (err[0].errors[0].code === 'file-invalid-type') {
        setErrorMessage(t('filePDFOnly'));
      }
    },
  });

  const deleteProjectCertificate = async (id: string) => {
    try {
      await deleteApiAuthenticated(
        `/app/projects/${projectGUID}/certificates/${id}`
      );
      const uploadedFilesTemp = uploadedFiles.filter((item) => item.id !== id);
      setUploadedFiles(uploadedFilesTemp);
    } catch (err) {
      setErrors(handleError(err as APIError));
    }
  };

  useEffect(() => {
    if (uploadedFiles && uploadedFiles.length == 0) {
      setShowToggle(true);
      setShowForm(true);
      setIsCertified(false);
    }
  }, [uploadedFiles]);

  const tenYearsAgo = new Date();
  tenYearsAgo.setFullYear(tenYearsAgo.getFullYear() - 10);

  return (
    <div className={styles.certificateContainer}>
      {loadFailed && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              {t('tryAgain')}
            </Button>
          }
        >
          {t('certificatesLoadFailed')}
        </Alert>
      )}

      {showToggle && (
        <FormControlLabel
          label={<span className={styles.toggleText}>{t('isCertified')}</span>}
          labelPlacement="end"
          control={
            <NewToggleSwitch
              name="isCertified"
              id="isCertified"
              checked={isCertified}
              onChange={() => setIsCertified(!isCertified)}
              inputProps={{ 'aria-label': 'secondary checkbox' }}
            />
          }
          sx={{ marginLeft: '0px' }}
        />
      )}

      {uploadedFiles && uploadedFiles.length > 0 ? (
        <div className={styles.formField}>
          {uploadedFiles.map((report) => {
            return (
              <div key={report.id} className={styles.reportPDFContainer}>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  href={getProjectPDFUrl('projectCertificate', report)}
                >
                  <PDFRed />
                </a>
                <div className={styles.reportPDFDetails}>
                  <p style={{ fontWeight: 'bold' }}>
                    {' '}
                    {t('certifiedBy')} {report.certifierName}{' '}
                  </p>
                  <p>{report.issueDate} </p>
                </div>
                <button
                  type="button"
                  id={'trashIconProjC'}
                  onClick={() => deleteProjectCertificate(report.id)}
                  className={styles.reportEditButton}
                >
                  <TrashIcon />
                </button>
              </div>
            );
          })}
        </div>
      ) : null}

      {showForm && isCertified ? (
        <>
          <InlineFormDisplayGroup>
            <Controller
              name="certifierName"
              rules={{ required: true }}
              control={control}
              defaultValue=""
              render={({ field: { onChange, value, onBlur } }) => (
                <TextField
                  label={t('certifierName')}
                  variant="outlined"
                  onChange={onChange}
                  onBlur={onBlur}
                  value={value}
                  error={errors.certifierName !== undefined}
                  helperText={
                    errors.certifierName !== undefined &&
                    errors.certifierName.message
                  }
                />
              )}
            />

            <LocalizationProvider
              dateAdapter={AdapterDateFns}
              adapterLocale={
                localeMapForDate[locale]
                  ? localeMapForDate[locale]
                  : localeMapForDate['en']
              }
            >
              <Controller
                name="issueDate"
                control={control}
                rules={{
                  required: t('certificationDateValidation'),
                }}
                defaultValue={new Date()}
                render={({ field: { onChange, value } }) => (
                  <MuiDatePicker
                    label={t('issueDate')}
                    localeText={{ toolbarTitle: t('issueDate') }}
                    slotProps={{
                      textField: {
                        error: errors.issueDate !== undefined,
                        helperText:
                          errors.issueDate !== undefined &&
                          errors.issueDate.message,
                      },
                    }}
                    disableFuture
                    maxDate={new Date()}
                    minDate={tenYearsAgo}
                    value={value}
                    onChange={onChange}
                  />
                )}
              />
            </LocalizationProvider>
          </InlineFormDisplayGroup>

          {errorMessage && errorMessage !== '' ? (
            <div className={styles.formFieldLarge}>
              <h4 className={styles.errorMessage}>{errorMessage}</h4>
            </div>
          ) : null}

          {errors.certifierName || errors.issueDate || certifierName === '' ? (
            <div style={{ opacity: 0.35 }}>
              <div className={styles.fileUploadContainer}>
                <Button variant="contained">{t('uploadCertificate')}</Button>
                <p style={{ marginTop: '18px' }}>{t('dragIn')}</p>
              </div>
            </div>
          ) : (
            <div {...getRootProps()}>
              <div className={styles.fileUploadContainer}>
                <Button variant="contained">
                  <input {...getInputProps()} />
                  {t('uploadCertificate')}
                </Button>
                <p style={{ marginTop: '18px' }}>{t('dragInPdf')}</p>
              </div>
            </div>
          )}
        </>
      ) : (
        <></>
      )}

      {uploadedFiles && uploadedFiles.length > 0 && !showForm ? (
        <div className={styles.formFieldLarge}>
          <button
            type="button"
            className={styles.inlineLinkButton}
            onClick={() => setShowForm(true)}
          >
            {t('addCertificate')}
          </button>
        </div>
      ) : (
        <></>
      )}
    </div>
  );
}

export default ProjectCertificates;
