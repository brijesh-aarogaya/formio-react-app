/**
 * Form.io utility functions
 * Ported from Flutter formio_utils.dart
 */

/**
 * Safely encode JSON with error handling
 * @param {any} data - Data to encode
 * @returns {string} - JSON string
 */
export function safeJsonEncode(data) {
  try {
    return JSON.stringify(data);
  } catch (error) {
    console.error('Error encoding JSON:', error);
    return '{}';
  }
}

/**
 * Validate if a form schema is valid
 * @param {object} schema - Form schema to validate
 * @returns {boolean} - True if valid
 */
export function isValidFormSchema(schema) {
  if (!schema || typeof schema !== 'object') {
    return false;
  }
  
  if (!schema.components || !Array.isArray(schema.components)) {
    return false;
  }
  
  return schema.components.length > 0;
}

/**
 * Generate platform-specific JavaScript for communication
 * @returns {string} - Platform JS string
 */
export function generatePlatformJS() {
  // For React, we use window.parent.postMessage for iframe communication
  return `
    function notifyReact(type, data) {
      try {
        const message = {
          type: 'formio_event',
          handler: type,
          data: data
        };
        
        // Try window.parent.postMessage for iframe
        if (window.parent && window.parent !== window) {
          window.parent.postMessage(message, '*');
          console.log('Message sent to React via postMessage:', message);
          return;
        }
        
        // Fallback to custom event
        window.dispatchEvent(new CustomEvent('formio_message', { 
          detail: message 
        }));
        console.log('Message sent via custom event:', message);
      } catch (error) {
        console.error('Error notifying React:', error);
      }
    }
  `.trim();
}

/**
 * Create HTML URL from content using Blob
 * @param {string} htmlContent - HTML content as string
 * @returns {string} - Blob URL
 */
export function createHtmlUrl(htmlContent) {
  try {
    const blob = new Blob([htmlContent], { type: 'text/html' });
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error('Error creating HTML URL:', error);
    // Fallback to data URL
    return `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`;
  }
}

/**
 * Cleanup blob URL
 * @param {string} url - URL to cleanup
 */
export function cleanupHtmlUrl(url) {
  try {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error('Error cleaning up URL:', error);
  }
}

/**
 * Load asset as string (for template loading)
 * @param {string} path - Asset path
 * @returns {Promise<string>} - Asset content
 */
export async function loadAssetAsString(path) {
  try {
    const response = await fetch(path);
    if (!response.ok) {
      throw new Error(`Failed to load asset: ${path}`);
    }
    return await response.text();
  } catch (error) {
    console.error('Error loading asset:', error);
    throw error;
  }
}
