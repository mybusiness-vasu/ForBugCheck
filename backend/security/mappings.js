/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PERMISSION-API-UI MAPPING TABLE
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * CRITICAL SECURITY FILE - DO NOT MODIFY WITHOUT SECURITY REVIEW
 * 
 * This file provides the complete mapping between:
 * - Permissions
 * - Backend API endpoints
 * - UI components/actions
 * 
 * Rules:
 * 1. Every API endpoint MUST be protected by at least one permission
 * 2. Every UI action MUST have a corresponding permission check
 * 3. Unmapped endpoints/actions MUST be denied by default
 * 
 * Last Updated: 2025-12-24
 * Security Level: CRITICAL
 */

import { PERMISSIONS, PERMISSION_CODES } from './permissions.js';
import { ROLE_PERMISSIONS, ROLES } from './roles.js';

// ═══════════════════════════════════════════════════════════════════════════════
// API ENDPOINT REGISTRY
// Every API endpoint must be listed here with its required permission
// ═══════════════════════════════════════════════════════════════════════════════

export const API_ENDPOINT_PERMISSIONS = Object.freeze({
  // ─────────────────────────────────────────────────────────────────────────────
  // HEALTH CHECK (Public)
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/health': {
    permissions: [], // Public endpoint
    authentication: false,
    description: 'Health check endpoint'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // AUTHENTICATION (Special handling)
  // ─────────────────────────────────────────────────────────────────────────────
  'POST /api/auth/login': {
    permissions: [], // No permission required - this grants access
    authentication: false,
    description: 'User login'
  },
  'GET /api/auth/me': {
    permissions: ['user.account.read_self'],
    authentication: true,
    description: 'Get current user info'
  },
  'PUT /api/auth/change-password': {
    permissions: ['user.password.change_self'],
    authentication: true,
    description: 'Change own password'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // USER MANAGEMENT
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/users': {
    permissions: ['user.account.read', 'user.account.read_self'],
    authentication: true,
    description: 'List users (admin: all, others: self only)'
  },
  'GET /api/users/:id': {
    permissions: ['user.account.read', 'user.account.read_self'],
    authentication: true,
    description: 'Get user by ID (admin: any, others: self only)',
    selfAccess: true
  },
  'POST /api/users': {
    permissions: ['user.account.create'],
    authentication: true,
    description: 'Create new user'
  },
  'PUT /api/users/:id': {
    permissions: ['user.account.update', 'user.account.update_self'],
    authentication: true,
    description: 'Update user (admin: all fields, others: limited self fields)',
    selfAccess: true
  },
  'DELETE /api/users/:id': {
    permissions: ['user.account.delete'],
    authentication: true,
    description: 'Delete user'
  },
  'POST /api/users/:id/reset-password': {
    permissions: ['user.password.reset'],
    authentication: true,
    description: 'Reset user password (admin only)'
  },
  'POST /api/users/change-password': {
    permissions: ['user.password.change_self'],
    authentication: true,
    description: 'Change own password'
  },
  'GET /api/users/me/permissions': {
    permissions: ['user.permission.view'],
    authentication: true,
    description: 'Get own permissions'
  },
  'POST /api/users/:id/toggle-status': {
    permissions: ['user.account.deactivate'],
    authentication: true,
    description: 'Toggle user active/inactive status'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // STAFF (Legacy - use /users instead)
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/staff': {
    permissions: ['user.account.read'],
    authentication: true,
    description: 'List staff members'
  },
  'POST /api/staff': {
    permissions: ['user.account.create'],
    authentication: true,
    description: 'Create staff member'
  },
  'PUT /api/staff/:id': {
    permissions: ['user.account.update'],
    authentication: true,
    description: 'Update staff member'
  },
  'DELETE /api/staff/:id': {
    permissions: ['user.account.delete'],
    authentication: true,
    description: 'Delete staff member'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // BORROWERS
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/borrowers': {
    permissions: ['borrower.profile.read'],
    authentication: true,
    description: 'List all borrowers'
  },
  'GET /api/borrowers/:id': {
    permissions: ['borrower.profile.read'],
    authentication: true,
    description: 'Get borrower by ID'
  },
  'POST /api/borrowers': {
    permissions: ['borrower.profile.create'],
    authentication: true,
    description: 'Create new borrower'
  },
  'PUT /api/borrowers/:id': {
    permissions: ['borrower.profile.update'],
    authentication: true,
    description: 'Update borrower'
  },
  'DELETE /api/borrowers/:id': {
    permissions: ['borrower.profile.delete'],
    authentication: true,
    description: 'Delete borrower'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // LOAN TYPES (Configuration)
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/loan-types': {
    permissions: ['config.loantype.read'],
    authentication: true,
    description: 'List loan types'
  },
  'GET /api/loan-types/:id': {
    permissions: ['config.loantype.read'],
    authentication: true,
    description: 'Get loan type by ID'
  },
  'POST /api/loan-types': {
    permissions: ['config.loantype.create'],
    authentication: true,
    description: 'Create loan type'
  },
  'PUT /api/loan-types/:id': {
    permissions: ['config.loantype.update'],
    authentication: true,
    description: 'Update loan type'
  },
  'DELETE /api/loan-types/:id': {
    permissions: ['config.loantype.delete'],
    authentication: true,
    description: 'Delete loan type'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // REPAYMENT METHODS (Configuration)
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/repayment-methods': {
    permissions: ['config.repaymentmethod.read'],
    authentication: true,
    description: 'List repayment methods'
  },
  'GET /api/repayment-methods/:id': {
    permissions: ['config.repaymentmethod.read'],
    authentication: true,
    description: 'Get repayment method by ID'
  },
  'POST /api/repayment-methods': {
    permissions: ['config.repaymentmethod.create'],
    authentication: true,
    description: 'Create repayment method'
  },
  'PUT /api/repayment-methods/:id': {
    permissions: ['config.repaymentmethod.update'],
    authentication: true,
    description: 'Update repayment method'
  },
  'DELETE /api/repayment-methods/:id': {
    permissions: ['config.repaymentmethod.delete'],
    authentication: true,
    description: 'Delete repayment method'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // LOANS
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/loans': {
    permissions: ['loan.application.read'],
    authentication: true,
    description: 'List all loans'
  },
  'GET /api/loans/:id': {
    permissions: ['loan.application.read'],
    authentication: true,
    description: 'Get loan by ID'
  },
  'POST /api/loans': {
    permissions: ['loan.application.create'],
    authentication: true,
    description: 'Create new loan'
  },
  'PUT /api/loans/:id': {
    permissions: ['loan.application.update'],
    authentication: true,
    description: 'Update loan'
  },
  'PUT /api/loans/:id/approve': {
    permissions: ['loan.application.approve'],
    authentication: true,
    description: 'Approve loan'
  },
  'PUT /api/loans/:id/reject': {
    permissions: ['loan.application.reject'],
    authentication: true,
    description: 'Reject loan'
  },
  'PUT /api/loans/:id/foreclose': {
    permissions: ['loan.foreclosure.initiate', 'loan.foreclosure.complete'],
    authentication: true,
    description: 'Foreclose loan'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // COLLECTIONS
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/collections': {
    permissions: ['collection.payment.read'],
    authentication: true,
    description: 'List all collections'
  },
  'GET /api/collections/:id': {
    permissions: ['collection.payment.read'],
    authentication: true,
    description: 'Get collection by ID'
  },
  'POST /api/collections': {
    permissions: ['collection.payment.create'],
    authentication: true,
    description: 'Create new collection'
  },
  'PUT /api/collections/:id': {
    permissions: ['collection.payment.update'],
    authentication: true,
    description: 'Update collection'
  },
  'DELETE /api/collections/:id': {
    permissions: ['collection.payment.void'],
    authentication: true,
    description: 'Void collection'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // STATISTICS & DASHBOARD
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/stats': {
    permissions: ['report.dashboard.view'],
    authentication: true,
    description: 'Get dashboard statistics'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // AUDIT LOGS
  // ─────────────────────────────────────────────────────────────────────────────
  'GET /api/audit-logs': {
    permissions: ['audit.log.view'],
    authentication: true,
    description: 'List audit logs'
  },
  'GET /api/audit-logs/summary/stats': {
    permissions: ['audit.stats.view'],
    authentication: true,
    description: 'Get audit statistics'
  },
  'GET /api/audit-logs/recent/activity': {
    permissions: ['audit.activity.view'],
    authentication: true,
    description: 'Get recent activity'
  },
  'GET /api/audit-logs/export/csv': {
    permissions: ['audit.log.export'],
    authentication: true,
    description: 'Export audit logs to CSV'
  },
  'GET /api/audit-logs/:entityType/:entityId': {
    permissions: ['audit.log.view'],
    authentication: true,
    description: 'Get audit history for entity'
  },
  'POST /api/audit-logs/auth/login': {
    permissions: [], // Internal logging endpoint
    authentication: false,
    description: 'Track login event'
  },
  'POST /api/audit-logs/auth/logout': {
    permissions: [], // Internal logging endpoint
    authentication: false,
    description: 'Track logout event'
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// UI COMPONENT REGISTRY
// Every UI component with security implications must be listed here
// ═══════════════════════════════════════════════════════════════════════════════

export const UI_COMPONENT_PERMISSIONS = Object.freeze({
  // ─────────────────────────────────────────────────────────────────────────────
  // NAVIGATION
  // ─────────────────────────────────────────────────────────────────────────────
  'Sidebar.UserManagementLink': {
    permissions: ['user.account.read'],
    visibleToRoles: [ROLES.ADMIN],
    description: 'User Management navigation link'
  },
  'Sidebar.StaffLink': {
    permissions: ['user.account.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Staff management navigation link'
  },
  'Sidebar.BorrowersLink': {
    permissions: ['borrower.profile.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Borrowers navigation link'
  },
  'Sidebar.LoansLink': {
    permissions: ['loan.application.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Loans navigation link'
  },
  'Sidebar.CollectionsLink': {
    permissions: ['collection.payment.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Collections navigation link'
  },
  'Sidebar.ReportsLink': {
    permissions: ['report.dashboard.view'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Reports navigation link'
  },
  'Sidebar.LoanTypesLink': {
    permissions: ['config.loantype.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Loan Types navigation link'
  },
  'Sidebar.RepaymentMethodsLink': {
    permissions: ['config.repaymentmethod.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Repayment Methods navigation link'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // USER MANAGEMENT PAGE
  // ─────────────────────────────────────────────────────────────────────────────
  'UserManagement.Page': {
    permissions: ['user.account.read'],
    visibleToRoles: [ROLES.ADMIN],
    description: 'User Management page access'
  },
  'UserManagement.CreateButton': {
    permissions: ['user.account.create'],
    visibleToRoles: [ROLES.ADMIN],
    description: 'Create user button'
  },
  'UserManagement.EditButton': {
    permissions: ['user.account.update'],
    visibleToRoles: [ROLES.ADMIN],
    description: 'Edit user button'
  },
  'UserManagement.DeleteButton': {
    permissions: ['user.account.delete'],
    visibleToRoles: [ROLES.ADMIN],
    description: 'Delete user button'
  },
  'UserManagement.ResetPasswordButton': {
    permissions: ['user.password.reset'],
    visibleToRoles: [ROLES.ADMIN],
    description: 'Reset password button'
  },
  'UserManagement.ToggleStatusButton': {
    permissions: ['user.account.deactivate'],
    visibleToRoles: [ROLES.ADMIN],
    description: 'Toggle user status button'
  },
  'UserManagement.RoleDropdown': {
    permissions: ['user.role.assign'],
    visibleToRoles: [ROLES.ADMIN],
    description: 'Role selection dropdown'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // BORROWER MANAGEMENT
  // ─────────────────────────────────────────────────────────────────────────────
  'Borrowers.Page': {
    permissions: ['borrower.profile.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Borrowers page access'
  },
  'Borrowers.AddButton': {
    permissions: ['borrower.profile.create'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Add borrower button'
  },
  'Borrowers.EditButton': {
    permissions: ['borrower.profile.update'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Edit borrower button'
  },
  'Borrowers.DeleteButton': {
    permissions: ['borrower.profile.delete'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Delete borrower button'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // LOAN MANAGEMENT
  // ─────────────────────────────────────────────────────────────────────────────
  'Loans.Page': {
    permissions: ['loan.application.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Loans page access'
  },
  'Loans.AddButton': {
    permissions: ['loan.application.create'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Add loan button'
  },
  'Loans.EditButton': {
    permissions: ['loan.application.update'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Edit loan button'
  },
  'Loans.ApproveButton': {
    permissions: ['loan.application.approve'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Approve loan button'
  },
  'Loans.RejectButton': {
    permissions: ['loan.application.reject'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Reject loan button'
  },
  'Loans.ForecloseButton': {
    permissions: ['loan.foreclosure.initiate'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Foreclose loan button'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // COLLECTION MANAGEMENT
  // ─────────────────────────────────────────────────────────────────────────────
  'Collections.Page': {
    permissions: ['collection.payment.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Collections page access'
  },
  'Collections.AddButton': {
    permissions: ['collection.payment.create'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF],
    description: 'Add collection button'
  },
  'Collections.EditButton': {
    permissions: ['collection.payment.update'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Edit collection button'
  },
  'Collections.VoidButton': {
    permissions: ['collection.payment.void'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Void collection button'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // CONFIGURATION
  // ─────────────────────────────────────────────────────────────────────────────
  'LoanTypes.Page': {
    permissions: ['config.loantype.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Loan Types page access'
  },
  'LoanTypes.AddButton': {
    permissions: ['config.loantype.create'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Add loan type button'
  },
  'LoanTypes.EditButton': {
    permissions: ['config.loantype.update'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Edit loan type button'
  },
  'LoanTypes.DeleteButton': {
    permissions: ['config.loantype.delete'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Delete loan type button'
  },
  'RepaymentMethods.Page': {
    permissions: ['config.repaymentmethod.read'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Repayment Methods page access'
  },
  'RepaymentMethods.AddButton': {
    permissions: ['config.repaymentmethod.create'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Add repayment method button'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // REPORTS
  // ─────────────────────────────────────────────────────────────────────────────
  'Reports.ExportCSVButton': {
    permissions: ['report.export.csv'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Export to CSV button'
  },
  'Reports.ExportPDFButton': {
    permissions: ['report.export.pdf'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Export to PDF button'
  },
  'CustomReports.Page': {
    permissions: ['report.custom.create'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Custom Reports page access'
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // AUDIT
  // ─────────────────────────────────────────────────────────────────────────────
  'AuditLog.Page': {
    permissions: ['audit.log.view'],
    visibleToRoles: [ROLES.ADMIN, ROLES.MANAGER],
    description: 'Audit Log page access'
  },
  'AuditLog.ExportButton': {
    permissions: ['audit.log.export'],
    visibleToRoles: [ROLES.ADMIN],
    description: 'Export audit logs button'
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get required permissions for an API endpoint
 * @param {string} method 
 * @param {string} path 
 * @returns {{permissions: string[], authentication: boolean, description: string}|null}
 */
export function getEndpointPermissions(method, path) {
  // Normalize path (remove :id parameters for matching)
  const normalizedPath = path.replace(/\/\d+/g, '/:id');
  const key = `${method.toUpperCase()} ${normalizedPath}`;
  
  return API_ENDPOINT_PERMISSIONS[key] || null;
}

/**
 * Check if a UI component should be visible for a role
 * @param {string} componentName 
 * @param {string} role 
 * @returns {boolean}
 */
export function isComponentVisibleForRole(componentName, role) {
  const component = UI_COMPONENT_PERMISSIONS[componentName];
  if (!component) return false;
  return component.visibleToRoles.includes(role);
}

/**
 * Get all visible components for a role
 * @param {string} role 
 * @returns {string[]}
 */
export function getVisibleComponentsForRole(role) {
  return Object.entries(UI_COMPONENT_PERMISSIONS)
    .filter(([name, config]) => config.visibleToRoles.includes(role))
    .map(([name]) => name);
}

/**
 * Get all endpoints accessible by a role
 * @param {string} role 
 * @returns {string[]}
 */
export function getAccessibleEndpointsForRole(role) {
  const rolePerms = new Set(ROLE_PERMISSIONS[role] || []);
  const hasAdminOverride = rolePerms.has('admin.system.all');
  
  return Object.entries(API_ENDPOINT_PERMISSIONS)
    .filter(([endpoint, config]) => {
      if (config.permissions.length === 0) return true; // Public
      if (hasAdminOverride) return true;
      return config.permissions.some(p => rolePerms.has(p));
    })
    .map(([endpoint]) => endpoint);
}

/**
 * Validate that all permissions in mappings exist in canonical registry
 */
export function validateMappings() {
  const errors = [];
  
  // Validate API endpoint permissions
  for (const [endpoint, config] of Object.entries(API_ENDPOINT_PERMISSIONS)) {
    for (const perm of config.permissions) {
      if (!PERMISSION_CODES.includes(perm)) {
        errors.push(`API endpoint '${endpoint}' references invalid permission: '${perm}'`);
      }
    }
  }
  
  // Validate UI component permissions
  for (const [component, config] of Object.entries(UI_COMPONENT_PERMISSIONS)) {
    for (const perm of config.permissions) {
      if (!PERMISSION_CODES.includes(perm)) {
        errors.push(`UI component '${component}' references invalid permission: '${perm}'`);
      }
    }
  }
  
  if (errors.length > 0) {
    const errorMsg = `CRITICAL: Invalid permission references in mappings:\n${errors.join('\n')}`;
    console.error(errorMsg);
    throw new Error(errorMsg);
  }
  
  console.log('✓ Permission mappings validation passed');
  return true;
}

// Run validation on module load
validateMappings();

// ═══════════════════════════════════════════════════════════════════════════════
// MAPPING SUMMARY
// ═══════════════════════════════════════════════════════════════════════════════

export const MAPPING_SUMMARY = Object.freeze({
  apiEndpoints: Object.keys(API_ENDPOINT_PERMISSIONS).length,
  uiComponents: Object.keys(UI_COMPONENT_PERMISSIONS).length,
  publicEndpoints: Object.values(API_ENDPOINT_PERMISSIONS).filter(c => c.permissions.length === 0).length,
  protectedEndpoints: Object.values(API_ENDPOINT_PERMISSIONS).filter(c => c.permissions.length > 0).length
});

export default {
  API_ENDPOINT_PERMISSIONS,
  UI_COMPONENT_PERMISSIONS,
  getEndpointPermissions,
  isComponentVisibleForRole,
  getVisibleComponentsForRole,
  getAccessibleEndpointsForRole,
  validateMappings,
  MAPPING_SUMMARY
};
