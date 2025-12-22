// Configuration
const CONFIG = {
  schema: "{{schemaJson}}",
  initialData: "{{initialDataJson}}",
  options: "{{optionsJson}}",
  readOnly: "{{readOnly}}",
  enableValidation: "{{enableValidation}}",
  debounceTime: "{{debounceTime}}",
};

// State management
let formInstance = null;
let formData = Object.assign({}, CONFIG.initialData);
let isSubmitting = false;
let changeTimeout = null;
let isFormReady = false;
let formioLoaded = false;
let initializationStarted = false;

// Platform-specific communication function (for React)
{{platformJS}}

function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

// Quick utility functions
function showLoading() {
  console.log("Form initializing...");
}

function hideLoading() {
  console.log("Form ready, showing form container");
  const formContainer = document.getElementById("formio-container");

  if (formContainer) {
    formContainer.style.display = "block";
    formContainer.style.visibility = "visible";
    formContainer.classList.add("loaded");
  }
}

function showError(message) {
  console.error("Form error:", message);
  const errorContainer = document.getElementById("error-container");
  const formContainer = document.getElementById("formio-container");

  if (formContainer) {
    formContainer.style.display = "none";
  }

  if (errorContainer) {
    errorContainer.style.display = "flex";
    const errorMessageEl = document.getElementById("error-message");
    if (errorMessageEl) {
      errorMessageEl.textContent = message || "Unknown error occurred";
    }
  }
}

// Optimized readonly mode handling
function handleReadOnlyMode() {
  if (CONFIG.readOnly) {
    document.getElementById("formio-container").classList.add("readonly-mode");
    // Immediate button hiding
    requestAnimationFrame(() => {
      const buttons = document.querySelectorAll(
        'button[type="submit"], .btn-primary, .formio-form-submit, .submit-button, .btn-secondary, .formio-form-cancel, .cancel-button'
      );
      buttons.forEach((btn) => (btn.style.display = "none"));
    });
  }
}

// Optimized event handlers
const debouncedNotifyChange = debounce((submissionData) => {
  notifyReact("change", submissionData);
}, CONFIG.debounceTime);

function handleFormReady() {
  if (isFormReady) {
    console.log("Form already ready, skipping duplicate call");
    return;
  }

  console.log("Form ready - notifying React");
  isFormReady = true;

  // Show form container immediately
  hideLoading();
  handleReadOnlyMode();

  // Notify React that form is ready - this triggers state change
  notifyReact("ready", { success: true });
  console.log("Form ready notification sent to React");
}

function handleFormChange(event) {
  try {
    if (event?.changed?.instance?.data) {
      formData = { ...event.changed.instance.data };
      // Send actual Form.io submission format - just the data object
      const submission = {
        data: formData,
      };
      console.log("=== FORM CHANGE ===");
      console.log("Submission structure:", JSON.stringify(submission, null, 2));
      debouncedNotifyChange(submission);
    }
  } catch (error) {
    console.error("Error handling form change:", error);
  }
}

function handleFormError(error) {
  // Filter out cookie-related errors quickly
  const message = error?.message || error?.toString() || "Unknown form error";
  if (message.includes("Failed to read the 'cookie' property")) {
    return; // Silent ignore
  }

  console.error("Form error:", error);
  notifyReact("error", { message });
}

function handleFormSubmit(submission) {
  if (CONFIG.readOnly || isSubmitting) return false;

  isSubmitting = true;
  console.log("Form submission:", submission);

  setTimeout(() => {
    isSubmitting = false;
  }, 10);

  // Send actual Form.io submission object
  notifyReact("submit", submission || { data: formData });
}

function handleValidationError(component, errors) {
  if (!CONFIG.enableValidation || !errors?.length) return;

  try {
    const errorList = errors.map((err) => ({
      message: err?.message || err?.toString() || "Validation error",
      level: err?.level || "error",
    }));

    notifyReact("validation", {
      component: component?.key || "unknown",
      errors: errorList,
    });
  } catch (error) {
    console.error("Error handling validation:", error);
  }
}

// Optimized form initialization
async function initializeForm() {
  if (initializationStarted) return;
  initializationStarted = true;

  try {
    console.log("Starting optimized form initialization");

    const container = document.getElementById("formio-container");
    if (!container) throw new Error("Form container not found");

    // Quick schema validation
    if (!CONFIG.schema?.components?.length) {
      throw new Error("Invalid form schema");
    }

    // Optimized form options
    const formOptions = {
      readOnly: CONFIG.readOnly,
      noAlerts: true,
      buttonSettings: CONFIG.readOnly
        ? { showSubmit: false, showCancel: false }
        : { showCancel: false, ...CONFIG.options.buttonSettings },
      sanitize: CONFIG.options.sanitize !== false,
      language: CONFIG.options.language || "en",
      saveDraft: false,
      alwaysConfirmComponentRemoval: false,
      // Performance optimizations
      viewAsHtml: false,
      readOnlyValue: CONFIG.readOnly,
      flatten: false,
    };

    console.log("Creating form with optimized options");
    console.log("Initial data:", JSON.stringify(CONFIG.initialData, null, 2));

    formInstance = await Formio.createForm(
      container,
      CONFIG.schema,
      formOptions
    );

    if (!formInstance) {
      throw new Error("Failed to create form instance");
    }

    // Set data IMMEDIATELY after form creation and BEFORE event binding
    if (
      CONFIG.initialData &&
      typeof CONFIG.initialData === "object" &&
      Object.keys(CONFIG.initialData).length > 0
    ) {
      console.log(
        "Setting initial form data:",
        JSON.stringify(CONFIG.initialData, null, 2)
      );

      formInstance
        .setSubmission({
          data: CONFIG.initialData,
          submitted: false,
        })
        .then(() => {
          console.log("Form submission data set successfully");
          formData = { ...CONFIG.initialData };
        })
        .catch((err) => {
          console.error("Error setting submission:", err);
          // Fallback to direct assignment
          formInstance.submission = { data: CONFIG.initialData };
          formData = { ...CONFIG.initialData };
        });
    }

    // Efficient event binding
    formInstance.on("render", handleFormReady);
    formInstance.on("change", handleFormChange);
    formInstance.on("error", handleFormError);

    if (!CONFIG.readOnly) {
      formInstance.on("submit", handleFormSubmit);
    }

    if (CONFIG.enableValidation) {
      formInstance.on("componentError", handleValidationError);
    }

    // Reduced fallback timeout
    setTimeout(() => {
      if (!isFormReady) {
        console.log("Fallback form ready trigger");
        handleFormReady();
      }
    }, 10);
  } catch (error) {
    console.error("Form initialization failed:", error);

    // Handle cookie errors gracefully
    if (error.message?.includes("Failed to read the 'cookie' property")) {
      console.warn("Cookie error - proceeding anyway");
      handleFormReady();
      return;
    }

    showError(error.message || "Failed to initialize form");
    notifyReact("error", {
      message: error.message || "Initialization failed",
      type: "initialization",
    });
  }
}

// Function to be called when Formio script loads
function initializeFormAfterLoad() {
  formioLoaded = true;
  console.log("Formio script loaded, initializing...");

  // Small delay to ensure DOM is ready
  setTimeout(() => {
    if (document.readyState === "complete") {
      initializeForm();
    } else {
      document.addEventListener("DOMContentLoaded", initializeForm);
    }
  }, 10);
}

function retryInitialization() {
  initializationStarted = false;
  formInstance = null;
  formData = { ...CONFIG.initialData };
  isFormReady = false;
  showLoading();

  if (formioLoaded) {
    setTimeout(initializeForm, 100);
  } else {
    console.log("Waiting for Formio to load...");
  }
}

// Enhanced error handling
window.addEventListener("error", (event) => {
  const error = event.error;

  // Quick filter for cookie errors
  if (
    error?.message?.includes("Failed to read the 'cookie' property") &&
    location.protocol === "data:"
  ) {
    event.preventDefault();
    return false;
  }

  console.error("Global error:", error);
  notifyReact("error", {
    message: error?.message || "Unexpected error occurred",
    type: "runtime",
  });
});

// Optimized unhandled rejection handler
window.addEventListener("unhandledrejection", (event) => {
  if (event.reason?.message?.includes("Failed to read the 'cookie' property")) {
    event.preventDefault();
    return;
  }

  console.error("Unhandled promise rejection:", event.reason);
  notifyReact("error", {
    message: event.reason?.message || "Promise rejection",
    type: "promise",
  });
});

// Setup retry button immediately
document.addEventListener("DOMContentLoaded", () => {
  const retryButton = document.getElementById("retry-button");
  if (retryButton) {
    retryButton.addEventListener("click", retryInitialization);
  }
});

// ============================================================
// EXTERNAL CONTROL FUNCTIONS (for React UI Submit)
// ============================================================

/**
 * Get current form data as submission object
 * Returns: { data: {...} } - same structure as onSubmit
 */
function getFormioData() {
  try {
    if (!formInstance) {
      console.warn("Form instance not available");
      return null;
    }

    const currentData = formInstance.submission?.data || formData;
    return {
      data: currentData,
    };
  } catch (error) {
    console.error("Error getting form data:", error);
    return null;
  }
}

/**
 * Programmatically submit the form
 * This triggers validation and onSubmit callback
 * Returns: true if submitted successfully, false otherwise
 */
function submitFormio() {
  try {
    if (!formInstance) {
      console.warn("Form instance not available");
      return false;
    }

    if (CONFIG.readOnly) {
      console.warn("Cannot submit form in read-only mode");
      return false;
    }

    console.log("Programmatic submit triggered from React");

    // Get current submission
    const submission = formInstance.submission || { data: formData };

    // Trigger submit event manually
    handleFormSubmit(submission);

    return true;
  } catch (error) {
    console.error("Error submitting form:", error);
    return false;
  }
}

/**
 * Validate the form
 * Returns: true if valid, false if validation errors exist
 */
function validateFormio() {
  try {
    if (!formInstance) {
      console.warn("Form instance not available");
      return false;
    }

    // Check form validity
    const isValid = formInstance.checkValidity(
      formInstance.submission?.data || formData,
      true, // dirty check
      formInstance.submission?.data || formData // existing data
    );

    console.log("Form validation result:", isValid);
    return isValid;
  } catch (error) {
    console.error("Error validating form:", error);
    return false;
  }
}

// Make functions globally accessible
window.getFormioData = getFormioData;
window.submitFormio = submitFormio;
window.validateFormio = validateFormio;

// Fallback initialization if script doesn't load
setTimeout(() => {
  if (!formioLoaded && typeof Formio !== "undefined") {
    console.log("Formio detected via fallback");
    initializeFormAfterLoad();
  }
}, 2000);
