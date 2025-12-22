/**
 * FormioComponent
 * Main Form.io wrapper component for React
 * Equivalent to Flutter's FormioComponent widget
 */

import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { generateHtmlContent } from '../../services/formioService.js';
import { createHtmlUrl, cleanupHtmlUrl, isValidFormSchema } from '../../utils/formioUtils.js';
import { FormioLoadState } from '../../types/formio.types.js';
import styles from './FormioComponent.module.css';

const FormioComponent = forwardRef(({
  config,
  onReady,
  onDataChange,
  onSubmit,
  onError,
  onValidationError
}, ref) => {
  const iframeRef = useRef(null);
  const [loadState, setLoadState] = useState(FormioLoadState.LOADING);
  const [htmlUrl, setHtmlUrl] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [formReady, setFormReady] = useState(false);
  const latestSubmissionRef = useRef(null);

  // Expose methods to parent component via ref
  useImperativeHandle(ref, () => ({
    submitForm: async () => {
      if (!iframeRef.current || loadState !== FormioLoadState.READY) {
        console.warn('Form not ready for submission');
        return false;
      }
      try {
        const result = iframeRef.current.contentWindow.submitFormio();
        return result === true || result === 'true';
      } catch (error) {
        console.error('Error submitting form:', error);
        return false;
      }
    },
    validateForm: async () => {
      if (!iframeRef.current || loadState !== FormioLoadState.READY) {
        console.warn('Form not ready for validation');
        return false;
      }
      try {
        const result = iframeRef.current.contentWindow.validateFormio();
        return result === true || result === 'true';
      } catch (error) {
        console.error('Error validating form:', error);
        return false;
      }
    },
    getCurrentData: () => {
      return latestSubmissionRef.current;
    },
    getFormDataFromJS: async () => {
      if (!iframeRef.current || loadState !== FormioLoadState.READY) {
        return null;
      }
      try {
        const result = iframeRef.current.contentWindow.getFormioData();
        if (result && result.data) {
          return { data: result.data, isValid: true, errors: [] };
        }
        return null;
      } catch (error) {
        console.error('Error getting form data:', error);
        return null;
      }
    }
  }));

  // Initialize form
  useEffect(() => {
    let cleanup = false;

    const initializeForm = async () => {
      try {
        setLoadState(FormioLoadState.LOADING);
        setFormReady(false);
        setErrorMessage(null);

        // Validate form schema
        if (!isValidFormSchema(config.formSchema)) {
          throw new Error('Invalid form schema provided');
        }

        // Generate HTML content
        const htmlContent = await generateHtmlContent(config);
        const url = createHtmlUrl(htmlContent);

        if (!cleanup) {
          setHtmlUrl(url);
        }
      } catch (error) {
        console.error('Form initialization error:', error);
        if (!cleanup) {
          setErrorMessage(error.toString());
          setLoadState(FormioLoadState.ERROR);
          if (onError) {
            onError({
              component: 'system',
              message: `Failed to initialize form: ${error.toString()}`,
              level: 'error'
            });
          }
        }
      }
    };

    initializeForm();

    return () => {
      cleanup = true;
      if (htmlUrl) {
        cleanupHtmlUrl(htmlUrl);
      }
    };
  }, [config.formSchema]); // Re-initialize if schema changes

  // Message handler for iframe communication
  useEffect(() => {
    const handleMessage = (event) => {
      // Security: Verify origin if needed
      // if (event.origin !== 'expected-origin') return;

      const data = event.data;
      if (data && data.type === 'formio_event') {
        handleFormioMessage(data.handler, data.data);
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [onReady, onDataChange, onSubmit, onError, onValidationError]);

  const handleFormioMessage = (type, data) => {
    console.log('FormIO message:', type, data);

    try {
      switch (type) {
        case 'ready':
          setFormReady(true);
          setLoadState(FormioLoadState.READY);
          if (onReady) onReady();
          break;

        case 'change':
          if (data && data.data) {
            const submission = {
              data: data.data,
              isValid: data.isValid !== false,
              errors: data.errors || []
            };
            latestSubmissionRef.current = submission;
            if (onDataChange) onDataChange(submission);
          }
          break;

        case 'submit':
          if (data && data.data) {
            const submission = {
              data: data.data,
              isValid: data.isValid !== false,
              errors: data.errors || []
            };
            if (onSubmit) onSubmit(submission);
          }
          break;

        case 'error':
          const error = {
            component: data.component || 'system',
            message: data.message || 'Unknown error',
            level: data.level || 'error',
            context: data.context
          };
          setErrorMessage(error.message);
          if (error.level === 'error') {
            setLoadState(FormioLoadState.ERROR);
          }
          if (onError) onError(error);
          break;

        case 'validation':
          if (data && data.component && data.errors) {
            const errorList = data.errors.map(err => ({
              component: data.component,
              message: err.message || 'Validation error',
              level: err.level || 'error'
            }));
            if (onValidationError) {
              onValidationError(data.component, errorList);
            }
          }
          break;
      }
    } catch (error) {
      console.error('Error handling message:', error);
    }
  };

  const handleRetry = () => {
    setLoadState(FormioLoadState.LOADING);
    setErrorMessage(null);
    // Force re-render which will trigger useEffect
    setHtmlUrl(null);
  };

  if (loadState === FormioLoadState.ERROR) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorIcon}>⚠️</div>
        <h3>Unable to Load Form</h3>
        <p>{errorMessage || 'An unexpected error occurred'}</p>
        <button className={styles.retryButton} onClick={handleRetry}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={styles.formioWrapper}>
      {loadState === FormioLoadState.LOADING && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loader}></div>
          <p>Loading form...</p>
          <span>Please wait while we prepare your form</span>
        </div>
      )}
      {htmlUrl && (
        <iframe
          ref={iframeRef}
          src={htmlUrl}
          className={styles.formioIframe}
          title="Form.io Form"
          sandbox="allow-scripts allow-same-origin allow-forms"
        />
      )}
    </div>
  );
});

FormioComponent.displayName = 'FormioComponent';

export default FormioComponent;
