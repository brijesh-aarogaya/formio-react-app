/**
 * Type definitions for Form.io components
 * Equivalent to Flutter formio_models.dart
 */

/**
 * @typedef {Object} FormioConfig
 * @property {Object} formSchema - The Form.io schema
 * @property {Object} [initialData] - Initial form data
 * @property {boolean} [readOnly=false] - Read-only mode
 * @property {boolean} [enableValidation=true] - Enable validation
 * @property {FormioOptions} [options] - Form.io options
 * @property {string} [customCss] - Custom CSS to inject
 */

/**
 * @typedef {Object} FormioOptions
 * @property {boolean} [noAlerts=true] - Disable alerts
 * @property {boolean} [showCancel=false] - Show cancel button
 * @property {number} [debounceTime=300] - Debounce time in ms
 * @property {boolean} [sanitize=true] - Sanitize input
 * @property {string} [language='en'] - Language code
 */

/**
 * @typedef {Object} FormioSubmission
 * @property {Object} data - Form submission data
 * @property {Date} [timestamp] - Optional timestamp
 * @property {boolean} [isValid=true] - Validation status
 * @property {FormioError[]} [errors=[]] - Validation errors
 */

/**
 * @typedef {Object} FormioError
 * @property {string} component - Component key
 * @property {string} message - Error message
 * @property {string} [level='error'] - Error level
 * @property {Object} [context] - Additional context
 */

/**
 * @typedef {'loading'|'ready'|'error'} FormioLoadState
 */

export const FormioLoadState = {
  LOADING: 'loading',
  READY: 'ready',
  ERROR: 'error'
};
