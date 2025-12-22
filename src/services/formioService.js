/**
 * Form.io Service
 * Ported from Flutter formio_service.dart
 * Generates HTML content with Form.io integration
 */

import { 
  safeJsonEncode, 
  generatePlatformJS, 
  loadAssetAsString 
} from '../utils/formioUtils.js';

/**
 * Cache for app theme CSS to avoid reloading
 */
let appThemeCssCache = null;

/**
 * Generate HTML content for Form.io
 * @param {import('../types/formio.types.js').FormioConfig} config - Form configuration
 * @returns {Promise<string>} - Generated HTML content
 */
export async function generateHtmlContent(config) {
  const schemaJson = safeJsonEncode(config.formSchema);
  const initialDataJson = safeJsonEncode(config.initialData || {});
  const optionsJson = safeJsonEncode(config.options || getDefaultOptions());

  // Load HTML template
  let htmlContent = await loadAssetAsString('/formio/formio_template.html');

  // Load app theme CSS (cached after first load)
  const appThemeCss = await loadAppThemeCss();

  // Generate JavaScript
  const formIoJs = await generateOptimizedJavaScript(
    config,
    schemaJson,
    initialDataJson,
    optionsJson
  );

  // Replace all placeholders
  const finalHtmlContent = htmlContent
    .replace('{{language}}', config.options?.language || 'en')
    .replace('/*{{appThemeCss}}*/', appThemeCss)
    .replace('/*{{JavaScript}}*/', formIoJs)
    .replace('/*{{customCss}}*/', config.customCss || '');

  return finalHtmlContent;
}

/**
 * Load and cache the app theme CSS
 * @returns {Promise<string>} - CSS content
 */
async function loadAppThemeCss() {
  if (appThemeCssCache !== null) {
    return appThemeCssCache;
  }

  try {
    appThemeCssCache = await loadAssetAsString('/formio/css/app_theme.css');
    return appThemeCssCache;
  } catch (e) {
    console.warn('Could not load app_theme.css:', e);
    return '';
  }
}

/**
 * Generate optimized JavaScript for Form.io
 * @private
 */
async function generateOptimizedJavaScript(
  config,
  schemaJson,
  initialDataJson,
  optionsJson
) {
  let formIoApp = await loadAssetAsString('/formio/formio_app.js');
  
  const finalFormIoApp = formIoApp
    .replace('"{{schemaJson}}"', schemaJson)
    .replace('"{{initialDataJson}}"', initialDataJson)
    .replace('"{{optionsJson}}"', optionsJson)
    .replace('"{{readOnly}}"', `${config.readOnly || false}`)
    .replace('"{{enableValidation}}"', `${config.enableValidation !== false}`)
    .replace(
      '"{{debounceTime}}"',
      `${config.options?.debounceTime || 300}`
    )
    // Platform JS injection - replaces the placeholder WITHOUT quotes
    .replace('{{platformJS}}', generatePlatformJS());
  
  return finalFormIoApp;
}

/**
 * Get default Form.io options
 * @returns {import('../types/formio.types.js').FormioOptions}
 */
function getDefaultOptions() {
  return {
    noAlerts: true,
    showCancel: false,
    debounceTime: 300,
    sanitize: true,
    language: 'en'
  };
}

/**
 * Clear the cached theme CSS (useful for development)
 */
export function clearCache() {
  appThemeCssCache = null;
}
