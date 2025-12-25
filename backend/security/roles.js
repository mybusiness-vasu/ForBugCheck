/**
 * ROLES REGISTRY
 * ==============
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: 2025-12-25T14:26:45.481Z
 * Total Roles: 2
 */

import { PERMISSIONS, isValidPermission } from './permissions.js';

// =============================================================================
// ROLE DEFINITIONS
// =============================================================================

export const ROLES = {
  ADMIN: 'admin',
  STAFF: 'staff'
};

// =============================================================================
// ROLE METADATA
// =============================================================================

export const ROLE_METADATA = {
  'admin': {
    name: 'admin',
    description: 'Full system administrator with complete access',
    permissionCount: 55
  },
  'staff': {
    name: 'staff',
    description: 'Staff member with limited operational access',
    permissionCount: 19
  },
};

// =============================================================================
// ROLE -> PERMISSION MAPPINGS
// =============================================================================

export const ROLE_PERMISSIONS = {
  'admin': [
    'admin.system.configure',
    'user.account.create',
    'user.account.read',
    'user.account.read_self',
    'user.account.update',
    'user.account.update_self',
    'user.account.deactivate',
    'user.account.delete',
    'user.password.reset',
    'user.password.change_self',
    'user.password.force_change',
    'user.auth.lock',
    'user.auth.unlock',
    'user.role.assign',
    'user.role.revoke',
    'user.permission.view',
    'borrower.profile.create',
    'borrower.profile.read',
    'borrower.profile.update',
    'borrower.profile.delete',
    'borrower.status.update',
    'loan.application.create',
    'loan.application.read',
    'loan.application.update',
    'loan.application.approve',
    'loan.application.reject',
    'loan.disbursement.process',
    'loan.foreclosure.initiate',
    'loan.foreclosure.complete',
    'loan.schedule.view',
    'loan.schedule.generate',
    'collection.payment.create',
    'collection.payment.read',
    'collection.payment.update',
    'collection.payment.void',
    'collection.realization.update',
    'config.loantype.create',
    'config.loantype.read',
    'config.loantype.update',
    'config.loantype.delete',
    'config.repaymentmethod.create',
    'config.repaymentmethod.read',
    'config.repaymentmethod.update',
    'config.repaymentmethod.delete',
    'report.dashboard.view',
    'report.borrower.view',
    'report.loan.view',
    'report.collection.view',
    'report.custom.create',
    'report.export.csv',
    'report.export.pdf',
    'audit.log.view',
    'audit.log.export',
    'audit.stats.view',
    'audit.activity.view'
  ],
  'staff': [
    'user.account.read_self',
    'user.account.update_self',
    'user.password.change_self',
    'user.permission.view',
    'borrower.profile.create',
    'borrower.profile.read',
    'borrower.profile.update',
    'loan.application.create',
    'loan.application.read',
    'loan.schedule.view',
    'collection.payment.create',
    'collection.payment.read',
    'config.loantype.read',
    'config.repaymentmethod.read',
    'report.dashboard.view',
    'report.borrower.view',
    'report.loan.view',
    'report.collection.view',
    'audit.activity.view'
  ],
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Check if a role has a specific permission
 */
export function roleHasPermission(role, permissionCode) {
  if (!role || !permissionCode) return false;
  const rolePerms = ROLE_PERMISSIONS[role.toLowerCase()];
  if (!rolePerms) return false;
  return rolePerms.includes(permissionCode);
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role) {
  if (!role) return [];
  return ROLE_PERMISSIONS[role.toLowerCase()] || [];
}

/**
 * Check if a role exists
 */
export function isValidRole(role) {
  if (!role) return false;
  return role.toLowerCase() in ROLE_PERMISSIONS;
}

/**
 * Get role metadata
 */
export function getRoleMetadata(role) {
  if (!role) return null;
  return ROLE_METADATA[role.toLowerCase()] || null;
}

/**
 * Get all role names
 */
export function getAllRoles() {
  return Object.keys(ROLE_PERMISSIONS);
}

/**
 * Validate that all role permissions exist in the permission registry
 */
export function validateRolePermissions() {
  const errors = [];
  for (const [role, perms] of Object.entries(ROLE_PERMISSIONS)) {
    for (const perm of perms) {
      if (!isValidPermission(perm)) {
        errors.push(`Role "${role}" has invalid permission: ${perm}`);
      }
    }
  }
  return errors;
}

export default ROLE_PERMISSIONS;
