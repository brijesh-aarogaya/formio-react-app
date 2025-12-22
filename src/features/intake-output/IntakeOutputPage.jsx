/**
 * IntakeOutputPage with Demo Mode
 * Main page for Intake/Output form
 * Equivalent to Flutter's IntakeOutputPage
 */

import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import FormioComponent from '../../components/formio/FormioComponent.jsx';
import { sampleFormSchemaData } from '../../data/sampleFormSchema.js';
import { api } from '../../services/apiService.js';
import styles from './IntakeOutputPage.module.css';

function IntakeOutputPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef();
  
  // Get data from route state or use demo data
  const {
    formData,
    ipdAdmissionFormModel,
    viewMode = false,
    demoMode = true  // Set to true for demo by default
  } = location.state || { demoMode: true };

  // Demo patient data
  const demoPatientData = {
    patient: {
      name: 'Demo Patient',
      patientId: 'DEMO-001'
    },
    ipd: {
      ipdAdmissionId: 'IPD-DEMO-001',
      ward: 'Demo Ward'
    }
  };

  const patientData = ipdAdmissionFormModel || demoPatientData;
  const patientId = patientData?.patient?.patientId;
  const ipdAdmissionId = patientData?.ipd?.ipdAdmissionId;

  const [isLoading, setIsLoading] = useState(!demoMode);
  const [formSchemaData, setFormSchemaData] = useState(demoMode ? sampleFormSchemaData : null);
  const [initialData, setInitialData] = useState(formData?.submittedData || {});
  const [error, setError] = useState(null);
  const isEditMode = formData != null;

  useEffect(() => {
    if (!demoMode) {
      loadFormSchema();
    }
  }, [demoMode]);

  const loadFormSchema = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await api.getFormSchemaByCode('ip_intake_output', 'IPD_ADMISSION');
      setFormSchemaData(response?.currentVersion || response);
    } catch (err) {
      console.error('Error fetching form schema:', err);
      setError(err.message || 'Failed to load form schema');
      // Fallback to demo mode on error
      setFormSchemaData(sampleFormSchemaData);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (formRef.current) {
      const success = await formRef.current.submitForm();
      if (!success) {
        console.warn('Form submission failed validation');
      }
    }
  };

  const handleFormSubmit = async (submission) => {
    if (demoMode) {
      // Demo mode - just log and show success
      console.log('Demo form submission:', submission.data);
      alert('✅ Form Submitted Successfully (Demo Mode)\n\nData: ' + JSON.stringify(submission.data, null, 2));
      navigate(-1);
    } else {
      // Real API submission
      try {
        setIsLoading(true);
        const body = {
          submittedData: submission.data,
          entityId: ipdAdmissionId,
          entityType: 'IPD_ADMISSION',
          patientId: patientId,
          formVersionId: formSchemaData?.id,
          status: 'IPD_ADMISSION',
          formDefinitionId: formSchemaData?.formDefinitionId,
          facilityId: localStorage.getItem('facilityId')
        };

        if (isEditMode) {
          await api.updateForm(formData.id, body);
          alert('✅ Form Updated Successfully');
        } else {
          await api.submitForm(body);
          alert('✅ Form Submitted Successfully');
        }
        navigate(-1);
      } catch (err) {
        console.error('Error saving form:', err);
        alert('❌ Failed to save form: ' + err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const toggleDemoMode = () => {
    navigate('/intake-output', {
      state: {
        ...location.state,
        demoMode: !demoMode
      },
      replace: true
    });
    window.location.reload();
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.header}>
        <button className={styles.backButton} onClick={handleBack}>
          ← Back
        </button>
        <h1 className={styles.title}>Intake/Output</h1>
        {demoMode && (
          <span className={styles.demoBadge}>DEMO MODE</span>
        )}
      </div>

      {/* Patient/IPD Information Card */}
      <div className={styles.patientCard}>
        <div className={styles.patientInfo}>
          <div className={styles.infoRow}>
            <label>Patient Name:</label>
            <span>{patientData.patient?.name || 'N/A'}</span>
          </div>
          <div className={styles.infoRow}>
            <label>Patient ID:</label>
            <span>{patientData.patient?.patientId || 'N/A'}</span>
          </div>
          <div className={styles.infoRow}>
            <label>IPD Admission ID:</label>
            <span>{patientData.ipd?.ipdAdmissionId || 'N/A'}</span>
          </div>
          <div className={styles.infoRow}>
            <label>Ward:</label>
            <span>{patientData.ipd?.ward || 'N/A'}</span>
          </div>
        </div>
        {demoMode && (
          <div className={styles.demoInfo}>
            <p>🎯 You're viewing a demo form. To connect to real API:</p>
            <ol>
              <li>Create <code>.env.local</code> file</li>
              <li>Set <code>VITE_API_BASE_URL</code></li>
              <li>Disable demo mode</li>
            </ol>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && !isLoading && !demoMode && (
        <div className={styles.errorBanner}>
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {/* Form Container */}
      <div className={styles.formContainer}>
        {isLoading ? (
          <div className={styles.loaderContainer}>
            <div className={styles.loader}></div>
            <p>Loading form...</p>
          </div>
        ) : formSchemaData ? (
          <FormioComponent
            ref={formRef}
            config={{
              formSchema: formSchemaData.schema || {},
              initialData: initialData,
              readOnly: viewMode,
              enableValidation: true,
              customCss: formSchemaData.customCss,
              options: {
                language: 'en',
                debounceTime: 300,
                noAlerts: true,
                showCancel: false
              }
            }}
            onSubmit={handleFormSubmit}
            onError={(error) => {
              console.error('Form error:', error);
            }}
            onReady={() => {
              console.log('Form ready');
            }}
          />
        ) : (
          <div className={styles.noDataMessage}>
            <p>No form schema available</p>
            <button onClick={() => window.location.reload()}>Retry</button>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {!viewMode && !isLoading && formSchemaData && (
        <div className={styles.actionButtons}>
          <button 
            className={styles.cancelButton} 
            onClick={handleBack}
          >
            Cancel
          </button>
          <button 
            className={styles.submitButton} 
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isEditMode ? 'Update' : 'Submit'}
          </button>
        </div>
      )}
    </div>
  );
}

export default IntakeOutputPage;
