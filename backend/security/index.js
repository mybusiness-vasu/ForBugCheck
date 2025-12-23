/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SECURITY MODULE - MAIN INDEX
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * CRITICAL SECURITY FILE
 * 
 * This is the main entry point for the security module.
 * Import from here to get all security components.
 * 
 * Last Updated: 2025-12-24
 * Security Level: CRITICAL
 */

// Permission Registry
export {
  PERMISSIONS,
  PERMISSION_CODES,
  DOMAINS,
  PERMISSION_SUMMARY,
  getPermission,
  getPermissionsByDomain,
  getPermissionsByRisk,
  hasPermission,
  isHighRiskPermission,
  getHighRiskPermissions
} from './permissions.js';

// Role Definitions
export {
  ROLES,
  ROLE_LIST,
  ROLE_PERMISSIONS,
  ROLE_METADATA,
  ROLE_PERMISSION_SUMMARY,
  getRolePermissions,
  roleHasPermission,
  isValidRole,
  isRoleHigherOrEqual,
  getRolesWithPermission
} from './roles.js';

// Permission-API-UI Mappings
export {
  API_ENDPOINT_PERMISSIONS,
  UI_COMPONENT_PERMISSIONS,
  MAPPING_SUMMARY,
  getEndpointPermissions,
  isComponentVisibleForRole,
  getVisibleComponentsForRole,
  getAccessibleEndpointsForRole
} from './mappings.js';

// Enforcement Middleware
export {
  authenticate,
  requirePermission,
  requireAllPermissions,
  adminOnly,
  selfOrAdmin,
  enforceEndpointPermissions,
  AuthErrorCodes,
  
  // Helper functions
  userHasPermission,
  userHasAllPermissions,
  userHasAnyPermission,
  isAccessingSelf,
  isAdmin,
  
  // Admin protection
  validateAdminExists,
  isLastAdmin
} from './enforcement.js';

// Validation
export {
  validatePermissionSystem,
  validateOnStartup,
  generateDocumentation
} from './validator.js';

// ═══════════════════════════════════════════════════════════════════════════════
// CONVENIENCE EXPORTS
// ═══════════════════════════════════════════════════════════════════════════════

// Quick access to common permissions (avoid magic strings)
export const P = {
  // Admin
  ADMIN_SYSTEM_ALL: 'admin.system.all',
  
  // User Management
  USER_ACCOUNT_CREATE: 'user.account.create',
  USER_ACCOUNT_READ: 'user.account.read',
  USER_ACCOUNT_UPDATE: 'user.account.update',
  USER_ACCOUNT_DELETE: 'user.account.delete',
  USER_ACCOUNT_LIST: 'user.account.list',
  USER_PASSWORD_RESET: 'user.password.reset',
  USER_PASSWORD_CHANGE_OWN: 'user.password.change_own',
  USER_AUTH_LOGIN: 'user.auth.login',
  USER_AUTH_LOGOUT: 'user.auth.logout',
  USER_ROLE_ASSIGN: 'user.role.assign',
  USER_ROLE_REVOKE: 'user.role.revoke',
  USER_STATUS_ACTIVATE: 'user.status.activate',
  USER_STATUS_DEACTIVATE: 'user.status.deactivate',
  USER_PROFILE_VIEW_OWN: 'user.profile.view_own',
  
  // Borrower Management
  BORROWER_PROFILE_CREATE: 'borrower.profile.create',
  BORROWER_PROFILE_READ: 'borrower.profile.read',
  BORROWER_PROFILE_UPDATE: 'borrower.profile.update',
  BORROWER_PROFILE_DELETE: 'borrower.profile.delete',
  BORROWER_STATUS_MODIFY: 'borrower.status.modify',
  
  // Loan Management
  LOAN_APPLICATION_CREATE: 'loan.application.create',
  LOAN_APPLICATION_READ: 'loan.application.read',
  LOAN_APPLICATION_UPDATE: 'loan.application.update',
  LOAN_APPLICATION_DELETE: 'loan.application.delete',
  LOAN_APPLICATION_APPROVE: 'loan.application.approve',
  LOAN_DISBURSEMENT_PROCESS: 'loan.disbursement.process',
  LOAN_FORECLOSURE_REQUEST: 'loan.foreclosure.request',
  LOAN_FORECLOSURE_PROCESS: 'loan.foreclosure.process',
  LOAN_SCHEDULE_VIEW: 'loan.schedule.view',
  LOAN_SCHEDULE_REGENERATE: 'loan.schedule.regenerate',
  
  // Collection Management
  COLLECTION_PAYMENT_CREATE: 'collection.payment.create',
  COLLECTION_PAYMENT_READ: 'collection.payment.read',
  COLLECTION_PAYMENT_UPDATE: 'collection.payment.update',
  COLLECTION_PAYMENT_DELETE: 'collection.payment.delete',
  COLLECTION_REALIZATION_PROCESS: 'collection.realization.process',
  
  // Configuration
  CONFIG_LOANTYPE_CREATE: 'config.loantype.create',
  CONFIG_LOANTYPE_READ: 'config.loantype.read',
  CONFIG_LOANTYPE_UPDATE: 'config.loantype.update',
  CONFIG_LOANTYPE_DELETE: 'config.loantype.delete',
  CONFIG_REPAYMENTMETHOD_CREATE: 'config.repaymentmethod.create',
  CONFIG_REPAYMENTMETHOD_READ: 'config.repaymentmethod.read',
  CONFIG_REPAYMENTMETHOD_UPDATE: 'config.repaymentmethod.update',
  CONFIG_REPAYMENTMETHOD_DELETE: 'config.repaymentmethod.delete',
  
  // Reports
  REPORT_DASHBOARD_VIEW: 'report.dashboard.view',
  REPORT_BORROWER_GENERATE: 'report.borrower.generate',
  REPORT_LOAN_GENERATE: 'report.loan.generate',
  REPORT_COLLECTION_GENERATE: 'report.collection.generate',
  REPORT_CUSTOM_CREATE: 'report.custom.create',
  REPORT_CUSTOM_VIEW: 'report.custom.view',
  REPORT_DATA_EXPORT: 'report.data.export',
  
  // Audit
  AUDIT_LOG_READ: 'audit.log.read',
  AUDIT_LOG_EXPORT: 'audit.log.export',
  AUDIT_STATS_VIEW: 'audit.stats.view',
  AUDIT_ACTIVITY_MONITOR: 'audit.activity.monitor'
};

// Quick access to roles
export const R = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  STAFF: 'staff'
};

// ═══════════════════════════════════════════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Initialize and validate the security module
 * Call this at application startup
 */
export async function initializeSecurity(options = {}) {
  const { skipValidation = false, verbose = true } = options;
  
  if (!skipValidation) {
    const { validateOnStartup } = await import('./validator.js');
    const result = validateOnStartup();
    if (verbose) {
      console.log('🔐 Security module initialized successfully');
    }
    return result;
  }
  
  return { valid: true, skipped: true };
}

// Import for default export
import { authenticate as authMiddleware, requirePermission as permMiddleware, adminOnly as adminMiddleware, selfOrAdmin as selfAdminMiddleware } from './enforcement.js';

export default {
  // Permissions
  P,
  R,
  
  // Functions
  initializeSecurity,
  
  // Re-exports for convenience
  requirePermission: permMiddleware,
  authenticate: authMiddleware,
  adminOnly: adminMiddleware,
  selfOrAdmin: selfAdminMiddleware
};
