/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ROLE-TO-PERMISSION MAPPING
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * CRITICAL SECURITY FILE - DO NOT MODIFY WITHOUT SECURITY REVIEW
 * 
 * This file defines the explicit mapping between roles and atomic permissions.
 * 
 * Rules enforced by this file:
 * 1. Roles ONLY reference atomic permissions from permissions.js
 * 2. NO grouped or implied permissions
 * 3. Each role is explicitly enumerated
 * 4. Role hierarchy is documented but not automatic
 * 
 * Last Updated: 2025-12-24
 * Security Level: CRITICAL
 */

import { PERMISSIONS, PERMISSION_CODES, isValidPermission } from './permissions.js';

// ═══════════════════════════════════════════════════════════════════════════════
// ROLE DEFINITIONS
// ═══════════════════════════════════════════════════════════════════════════════

export const ROLES = Object.freeze({
  ADMIN: 'admin',
  MANAGER: 'manager',
  STAFF: 'staff'
});

export const ROLE_LIST = Object.freeze(Object.values(ROLES));

// ═══════════════════════════════════════════════════════════════════════════════
// ROLE METADATA
// ═══════════════════════════════════════════════════════════════════════════════

export const ROLE_METADATA = Object.freeze({
  [ROLES.ADMIN]: {
    name: 'Administrator',
    description: 'Full system access including user management and configuration',
    hierarchyLevel: 3,
    canManageUsers: true,
    canManageConfig: true,
    isSystemRole: true
  },
  [ROLES.MANAGER]: {
    name: 'Manager',
    description: 'Can manage loans, collections, borrowers, and view reports',
    hierarchyLevel: 2,
    canManageUsers: false,
    canManageConfig: true,
    isSystemRole: false
  },
  [ROLES.STAFF]: {
    name: 'Staff',
    description: 'Can create and view loans/collections with limited edit access',
    hierarchyLevel: 1,
    canManageUsers: false,
    canManageConfig: false,
    isSystemRole: false
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// ROLE-PERMISSION MAPPING
// EXPLICIT ENUMERATION - NO GROUPING OR WILDCARDS (except admin.system.all)
// ═══════════════════════════════════════════════════════════════════════════════

export const ROLE_PERMISSIONS = Object.freeze({
  // ═══════════════════════════════════════════════════════════════════════════
  // ADMIN ROLE - Full system access
  // ═══════════════════════════════════════════════════════════════════════════
  [ROLES.ADMIN]: Object.freeze([
    // Admin override - CRITICAL: grants all permissions
    'admin.system.all',
    
    // USER DOMAIN - Full access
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
    
    // BORROWER DOMAIN - Full access
    'borrower.profile.create',
    'borrower.profile.read',
    'borrower.profile.update',
    'borrower.profile.delete',
    'borrower.status.update',
    
    // LOAN DOMAIN - Full access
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
    
    // COLLECTION DOMAIN - Full access
    'collection.payment.create',
    'collection.payment.read',
    'collection.payment.update',
    'collection.payment.void',
    'collection.realization.update',
    
    // CONFIG DOMAIN - Full access
    'config.loantype.create',
    'config.loantype.read',
    'config.loantype.update',
    'config.loantype.delete',
    'config.repaymentmethod.create',
    'config.repaymentmethod.read',
    'config.repaymentmethod.update',
    'config.repaymentmethod.delete',
    
    // REPORT DOMAIN - Full access
    'report.dashboard.view',
    'report.borrower.view',
    'report.loan.view',
    'report.collection.view',
    'report.custom.create',
    'report.export.csv',
    'report.export.pdf',
    
    // AUDIT DOMAIN - Full access
    'audit.log.view',
    'audit.log.export',
    'audit.stats.view',
    'audit.activity.view'
  ]),

  // ═══════════════════════════════════════════════════════════════════════════
  // MANAGER ROLE - Operations management without user admin
  // ═══════════════════════════════════════════════════════════════════════════
  [ROLES.MANAGER]: Object.freeze([
    // USER DOMAIN - Limited (read only, self management)
    'user.account.read',
    'user.account.read_self',
    'user.account.update_self',
    'user.password.change_self',
    'user.permission.view',
    
    // BORROWER DOMAIN - Full access
    'borrower.profile.create',
    'borrower.profile.read',
    'borrower.profile.update',
    'borrower.profile.delete',
    'borrower.status.update',
    
    // LOAN DOMAIN - Full access including approval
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
    
    // COLLECTION DOMAIN - Full access
    'collection.payment.create',
    'collection.payment.read',
    'collection.payment.update',
    'collection.payment.void',
    'collection.realization.update',
    
    // CONFIG DOMAIN - Full access
    'config.loantype.create',
    'config.loantype.read',
    'config.loantype.update',
    'config.loantype.delete',
    'config.repaymentmethod.create',
    'config.repaymentmethod.read',
    'config.repaymentmethod.update',
    'config.repaymentmethod.delete',
    
    // REPORT DOMAIN - Full access
    'report.dashboard.view',
    'report.borrower.view',
    'report.loan.view',
    'report.collection.view',
    'report.custom.create',
    'report.export.csv',
    'report.export.pdf',
    
    // AUDIT DOMAIN - View only
    'audit.log.view',
    'audit.stats.view',
    'audit.activity.view'
  ]),

  // ═══════════════════════════════════════════════════════════════════════════
  // STAFF ROLE - Day-to-day operations
  // ═══════════════════════════════════════════════════════════════════════════
  [ROLES.STAFF]: Object.freeze([
    // USER DOMAIN - Self only
    'user.account.read_self',
    'user.account.update_self',
    'user.password.change_self',
    'user.permission.view',
    
    // BORROWER DOMAIN - Create and read, limited update
    'borrower.profile.create',
    'borrower.profile.read',
    'borrower.profile.update',
    
    // LOAN DOMAIN - Create and read only (no approval)
    'loan.application.create',
    'loan.application.read',
    'loan.schedule.view',
    
    // COLLECTION DOMAIN - Create and read only
    'collection.payment.create',
    'collection.payment.read',
    
    // CONFIG DOMAIN - Read only
    'config.loantype.read',
    'config.repaymentmethod.read',
    
    // REPORT DOMAIN - View only (no export)
    'report.dashboard.view',
    'report.borrower.view',
    'report.loan.view',
    'report.collection.view',
    
    // AUDIT DOMAIN - View recent activity only
    'audit.activity.view'
  ])
});

// ═══════════════════════════════════════════════════════════════════════════════
// VALIDATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Validate all role-permission mappings at module load
 * Throws error if any invalid permission is found
 */
function validateRolePermissions() {
  const errors = [];
  
  for (const [role, permissions] of Object.entries(ROLE_PERMISSIONS)) {
    for (const permission of permissions) {
      if (!isValidPermission(permission)) {
        errors.push(`Role '${role}' has invalid permission: '${permission}'`);
      }
    }
  }
  
  if (errors.length > 0) {
    const errorMsg = `CRITICAL SECURITY ERROR: Invalid role-permission mappings detected:\n${errors.join('\n')}`;
    console.error(errorMsg);
    throw new Error(errorMsg);
  }
  
  console.log(`✓ Role-permission validation passed. ${Object.keys(ROLE_PERMISSIONS).length} roles validated.`);
}

// Run validation on module load
validateRolePermissions();

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Check if a role has a specific permission
 * @param {string} role 
 * @param {string} permission 
 * @returns {boolean}
 */
export function roleHasPermission(role, permission) {
  const rolePerms = ROLE_PERMISSIONS[role];
  if (!rolePerms) return false;
  
  // Check for admin override
  if (rolePerms.includes('admin.system.all')) return true;
  
  return rolePerms.includes(permission);
}

/**
 * Get all permissions for a role
 * @param {string} role 
 * @returns {string[]}
 */
export function getRolePermissions(role) {
  return ROLE_PERMISSIONS[role] ? [...ROLE_PERMISSIONS[role]] : [];
}

/**
 * Get all permissions for a role with full metadata
 * @param {string} role 
 * @returns {PermissionMetadata[]}
 */
export function getRolePermissionsWithMetadata(role) {
  const permissions = ROLE_PERMISSIONS[role] || [];
  return permissions.map(code => PERMISSIONS[code]).filter(Boolean);
}

/**
 * Get permission count for a role
 * @param {string} role 
 * @returns {number}
 */
export function getRolePermissionCount(role) {
  return (ROLE_PERMISSIONS[role] || []).length;
}

/**
 * Check if role is valid
 * @param {string} role 
 * @returns {boolean}
 */
export function isValidRole(role) {
  return ROLE_LIST.includes(role);
}

/**
 * Check if role1 is higher or equal to role2 in hierarchy
 * @param {string} role1 
 * @param {string} role2 
 * @returns {boolean}
 */
export function isRoleHigherOrEqual(role1, role2) {
  const level1 = ROLE_METADATA[role1]?.hierarchyLevel || 0;
  const level2 = ROLE_METADATA[role2]?.hierarchyLevel || 0;
  return level1 >= level2;
}

/**
 * Get roles that have a specific permission
 * @param {string} permission 
 * @returns {string[]}
 */
export function getRolesWithPermission(permission) {
  return Object.entries(ROLE_PERMISSIONS)
    .filter(([role, perms]) => 
      perms.includes(permission) || perms.includes('admin.system.all')
    )
    .map(([role]) => role);
}

/**
 * Get the difference in permissions between two roles
 * @param {string} role1 
 * @param {string} role2 
 * @returns {{onlyInRole1: string[], onlyInRole2: string[], common: string[]}}
 */
export function getPermissionDifference(role1, role2) {
  const perms1 = new Set(ROLE_PERMISSIONS[role1] || []);
  const perms2 = new Set(ROLE_PERMISSIONS[role2] || []);
  
  const onlyInRole1 = [...perms1].filter(p => !perms2.has(p));
  const onlyInRole2 = [...perms2].filter(p => !perms1.has(p));
  const common = [...perms1].filter(p => perms2.has(p));
  
  return { onlyInRole1, onlyInRole2, common };
}

// ═══════════════════════════════════════════════════════════════════════════════
// PERMISSION COUNT SUMMARY BY ROLE
// ═══════════════════════════════════════════════════════════════════════════════

export const ROLE_PERMISSION_SUMMARY = Object.freeze(
  Object.entries(ROLE_PERMISSIONS).reduce((acc, [role, perms]) => {
    acc[role] = {
      total: perms.length,
      hasAdminOverride: perms.includes('admin.system.all'),
      byDomain: perms.reduce((domainAcc, perm) => {
        const domain = perm.split('.')[0];
        domainAcc[domain] = (domainAcc[domain] || 0) + 1;
        return domainAcc;
      }, {})
    };
    return acc;
  }, {})
);

export default {
  ROLES,
  ROLE_LIST,
  ROLE_METADATA,
  ROLE_PERMISSIONS,
  roleHasPermission,
  getRolePermissions,
  getRolePermissionsWithMetadata,
  getRolePermissionCount,
  isValidRole,
  isRoleHigherOrEqual,
  getRolesWithPermission,
  getPermissionDifference,
  ROLE_PERMISSION_SUMMARY
};
