/**
 * useIntakeOutput Hook
 * State management for Intake/Output feature
 * Equivalent to Flutter's IntakeOutputNotifier
 */

import { useState, useEffect } from 'react';
import { api } from '../../services/apiService.js';

export function useIntakeOutput({ patientId, ipdAdmissionId, formData }) {
  const [isLoading, setIsLoading] = useState(false);
  const [formSchemaData, setFormSchemaData] = useState(null);
  const [initialData, setInitialData] = useState({});
  const [error, setError] = useState(null);

  const isEditMode = formData != null;
  const processType = 'intake_output';
  const domain = 'IPD_ADMISSION';
  const formSchemaCode = 'ip_intake_output';
  const entityType = 'IPD_ADMISSION';

  // Initialize
  useEffect(() => {
    init();
  }, [patientId, ipdAdmissionId, formData]);

  const init = () => {
    setInitialData(formData?.submittedData || {});
    formSchemaGet();
  };

  // Fetch form schema
  const formSchemaGet = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await api.getFormSchemaByCode(formSchemaCode, domain);
      setFormSchemaData(response?.currentVersion || response);
      
    } catch (err) {
      console.error('Error fetching form schema:', err);
      setError(err.message || 'Failed to load form schema');
    } finally {
      setIsLoading(false);
    }
  };

  // Get vitals/forms list
  const getFormsList = async (page = 1, pageSize = 10) => {
    try {
      const response = await api.getSubmittedFormList({
        patientId,
        page,
        pageSize,
        processType,
        encounterId: ipdAdmissionId,
        domain,
        includeData: true,
        sortBy: 'submittedDate',
        sortDir: 'desc'
      });
      
      return response?.items || [];
    } catch (err) {
      console.error('Error fetching forms list:', err);
      return [];
    }
  };

  // Save form data (create or update)
  const saveFormData = async (data) => {
    try {
      setIsLoading(true);
      setError(null);

      const body = {
        submittedData: data,
        entityId: ipdAdmissionId,
        entityType: entityType,
        patientId: patientId,
        formVersionId: formSchemaData?.id,
        status: entityType,
        formDefinitionId: formSchemaData?.formDefinitionId,
        // facilityId should come from user context/localStorage
        facilityId: localStorage.getItem('facilityId')
      };

      let response;
      if (isEditMode) {
        response = await api.updateForm(formData.id, body);
        showSuccessMessage('Form Updated Successfully');
      } else {
        response = await api.submitForm(body);
        showSuccessMessage('Form Submitted Successfully');
      }

      return response != null;
    } catch (err) {
      console.error('Error saving form data:', err);
      setError(err.message || 'Failed to save form');
      showErrorMessage(err.message || 'Failed to save form');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Helper functions for notifications
  const showSuccessMessage = (message) => {
    // You can use a toast library like react-toastify
    if (window.showToast) {
      window.showToast(message, 'success');
    } else {
      alert(message);
    }
  };

  const showErrorMessage = (message) => {
    if (window.showToast) {
      window.showToast(message, 'error');
    } else {
      alert(message);
    }
  };

  return {
    isLoading,
    formSchemaData,
    initialData,
    error,
    isEditMode,
    saveFormData,
    getFormsList,
    formSchemaGet
  };
}
