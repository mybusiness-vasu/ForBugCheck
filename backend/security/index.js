/**
 * SECURITY MODULE - MAIN ENTRY POINT
 * ===================================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: 2025-12-23T22:43:22.899Z
 */

// Re-export everything from submodules
export * from './permissions.js';
export * from './roles.js';
export * from './mappings.js';
export * from './enforcement.js';
export * from './validator.js';

// Import for initialization
import { validatePermissionSystem, getValidationSummary } from './validator.js';
import { ENFORCEMENT_CONFIG } from './enforcement.js';

// =============================================================================
// INITIALIZATION
// =============================================================================

let initialized = false;

/**
 * Initialize the security module
 * Call this at server startup
 */
export function initializeSecurity(options = {}) {
  if (initialized && !options.force) {
    console.log('🔐 Security module already initialized');
    return;
  }
  
  const { valid, errors } = validatePermissionSystem();
  
  if (!valid && !options.allowInvalid) {
    console.error('❌ FATAL: Permission system validation failed');
    console.error('   The application will not start with an invalid security configuration.');
    console.error('   Fix the errors above or set allowInvalid: true (not recommended).');
    process.exit(1);
  }
  
  initialized = true;
  console.log('🔐 Security module initialized successfully');
  
  return { valid, errors, summary: getValidationSummary() };
}

/**
 * Check if security module is initialized
 */
export function isInitialized() {
  return initialized;
}

// Default export
export default {
  initializeSecurity,
  isInitialized,
  config: ENFORCEMENT_CONFIG
};
