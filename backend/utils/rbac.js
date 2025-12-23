/**
 * Role-Based Access Control (RBAC) Module
 * 
 * This module provides authentication and authorization middleware
 * for the microfinance application. It enforces strict access control
 * based on user roles.
 * 
 * ROLES:
 * - admin: Full access to all resources, can manage users
 * - manager: Can manage loans, collections, borrowers, but not users
 * - staff: Can view and create loans/collections, limited edit access
 * 
 * CRITICAL: This is the security backbone of the application.
 * Any modification requires thorough testing.
 */

import { pool } from '../db.js';
import { errorResponse, sendResponse } from './responses.js';

// ============================================
// ROLE DEFINITIONS
// ============================================

export const Roles = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  STAFF: 'staff'
};

// Role hierarchy (higher index = more permissions)
const ROLE_HIERARCHY = {
  [Roles.STAFF]: 1,
  [Roles.MANAGER]: 2,
  [Roles.ADMIN]: 3
};

// ============================================
// PERMISSION DEFINITIONS
// ============================================

export const Permissions = {
  // User Management
  USER_CREATE: 'user:create',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  USER_RESET_PASSWORD: 'user:reset_password',
  
  // Borrower Management
  BORROWER_CREATE: 'borrower:create',
  BORROWER_READ: 'borrower:read',
  BORROWER_UPDATE: 'borrower:update',
  BORROWER_DELETE: 'borrower:delete',
  
  // Loan Management
  LOAN_CREATE: 'loan:create',
  LOAN_READ: 'loan:read',
  LOAN_UPDATE: 'loan:update',
  LOAN_APPROVE: 'loan:approve',
  LOAN_FORECLOSE: 'loan:foreclose',
  
  // Collection Management
  COLLECTION_CREATE: 'collection:create',
  COLLECTION_READ: 'collection:read',
  COLLECTION_UPDATE: 'collection:update',
  
  // Configuration
  CONFIG_LOAN_TYPES: 'config:loan_types',
  CONFIG_REPAYMENT_METHODS: 'config:repayment_methods',
  
  // Reports
  REPORT_VIEW: 'report:view',
  REPORT_EXPORT: 'report:export',
  
  // Audit
  AUDIT_VIEW: 'audit:view',
  AUDIT_EXPORT: 'audit:export'
};

// Role-Permission Mapping
const ROLE_PERMISSIONS = {
  [Roles.ADMIN]: [
    // Full access to everything
    ...Object.values(Permissions)
  ],
  
  [Roles.MANAGER]: [
    // User management (limited)
    Permissions.USER_READ,
    
    // Borrower management
    Permissions.BORROWER_CREATE,
    Permissions.BORROWER_READ,
    Permissions.BORROWER_UPDATE,
    Permissions.BORROWER_DELETE,
    
    // Loan management
    Permissions.LOAN_CREATE,
    Permissions.LOAN_READ,
    Permissions.LOAN_UPDATE,
    Permissions.LOAN_APPROVE,
    Permissions.LOAN_FORECLOSE,
    
    // Collection management
    Permissions.COLLECTION_CREATE,
    Permissions.COLLECTION_READ,
    Permissions.COLLECTION_UPDATE,
    
    // Configuration
    Permissions.CONFIG_LOAN_TYPES,
    Permissions.CONFIG_REPAYMENT_METHODS,
    
    // Reports
    Permissions.REPORT_VIEW,
    Permissions.REPORT_EXPORT,
    
    // Audit (view only)
    Permissions.AUDIT_VIEW
  ],
  
  [Roles.STAFF]: [
    // User management (none except self)
    Permissions.USER_READ,
    
    // Borrower management (limited)
    Permissions.BORROWER_CREATE,
    Permissions.BORROWER_READ,
    Permissions.BORROWER_UPDATE,
    
    // Loan management (limited)
    Permissions.LOAN_CREATE,
    Permissions.LOAN_READ,
    
    // Collection management
    Permissions.COLLECTION_CREATE,
    Permissions.COLLECTION_READ,
    
    // Reports (view only)
    Permissions.REPORT_VIEW
  ]
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role, permission) {
  const permissions = ROLE_PERMISSIONS[role] || [];
  return permissions.includes(permission);
}

/**
 * Check if role1 is higher or equal to role2 in hierarchy
 */
export function isRoleHigherOrEqual(role1, role2) {
  return (ROLE_HIERARCHY[role1] || 0) >= (ROLE_HIERARCHY[role2] || 0);
}

/**
 * Check if role is admin
 */
export function isAdmin(role) {
  return role === Roles.ADMIN;
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role) {
  return ROLE_PERMISSIONS[role] || [];
}

/**
 * Validate role is valid
 */
export function isValidRole(role) {
  return Object.values(Roles).includes(role);
}

// ============================================
// MIDDLEWARE FUNCTIONS
// ============================================

/**
 * Authentication Middleware
 * Verifies user is logged in and attaches user to request
 */
export async function authenticate(req, res, next) {
  try {
    const userId = req.headers['x-user-id'];
    
    if (!userId) {
      return sendResponse(res, errorResponse(
        'Authentication required',
        'AUTH_REQUIRED',
        null,
        401
      ));
    }
    
    // Fetch user from database
    const result = await pool.query(
      `SELECT id, employee_code, full_name, role, username, email, phone, status 
       FROM staff WHERE id = $1`,
      [parseInt(userId, 10)]
    );
    
    if (result.rows.length === 0) {
      return sendResponse(res, errorResponse(
        'Invalid user',
        'INVALID_USER',
        null,
        401
      ));
    }
    
    const user = result.rows[0];
    
    // Check if user is active
    if (user.status !== 'active') {
      return sendResponse(res, errorResponse(
        'Account is inactive',
        'ACCOUNT_INACTIVE',
        null,
        403
      ));
    }
    
    // Attach user to request
    req.user = {
      id: user.id,
      employeeCode: user.employee_code,
      fullName: user.full_name,
      role: user.role,
      username: user.username,
      email: user.email,
      phone: user.phone
    };
    
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return sendResponse(res, errorResponse(
      'Authentication failed',
      'AUTH_ERROR',
      error.message,
      500
    ));
  }
}

/**
 * Authorization Middleware Factory
 * Creates middleware that checks for required permissions
 * 
 * @param {...string} requiredPermissions - Permissions required (ANY of them)
 */
export function authorize(...requiredPermissions) {
  return (req, res, next) => {
    if (!req.user) {
      return sendResponse(res, errorResponse(
        'Authentication required',
        'AUTH_REQUIRED',
        null,
        401
      ));
    }
    
    const userRole = req.user.role;
    
    // Check if user has any of the required permissions
    const hasAnyPermission = requiredPermissions.some(permission => 
      hasPermission(userRole, permission)
    );
    
    if (!hasAnyPermission) {
      return sendResponse(res, errorResponse(
        'Access denied. Insufficient permissions.',
        'FORBIDDEN',
        `Required permissions: ${requiredPermissions.join(' OR ')}`,
        403
      ));
    }
    
    next();
  };
}

/**
 * Admin Only Middleware
 * Shorthand for requiring admin role
 */
export function adminOnly(req, res, next) {
  if (!req.user) {
    return sendResponse(res, errorResponse(
      'Authentication required',
      'AUTH_REQUIRED',
      null,
      401
    ));
  }
  
  if (!isAdmin(req.user.role)) {
    return sendResponse(res, errorResponse(
      'Admin access required',
      'ADMIN_REQUIRED',
      null,
      403
    ));
  }
  
  next();
}

/**
 * Self or Admin Middleware
 * Allows access if user is accessing their own resource or is admin
 * 
 * @param {Function} getTargetUserId - Function to extract target user ID from request
 */
export function selfOrAdmin(getTargetUserId) {
  return (req, res, next) => {
    if (!req.user) {
      return sendResponse(res, errorResponse(
        'Authentication required',
        'AUTH_REQUIRED',
        null,
        401
      ));
    }
    
    const targetUserId = getTargetUserId(req);
    const currentUserId = req.user.id;
    
    // Allow if admin or accessing own resource
    if (isAdmin(req.user.role) || parseInt(targetUserId, 10) === currentUserId) {
      return next();
    }
    
    return sendResponse(res, errorResponse(
      'Access denied. You can only access your own resources.',
      'FORBIDDEN',
      null,
      403
    ));
  };
}

// ============================================
// VALIDATION FUNCTIONS FOR USER MANAGEMENT
// ============================================

/**
 * Validate that operation won't leave system without admin
 */
export async function validateAdminExists(excludeUserId = null) {
  const query = excludeUserId
    ? `SELECT COUNT(*) as count FROM staff WHERE role = 'admin' AND status = 'active' AND id != $1`
    : `SELECT COUNT(*) as count FROM staff WHERE role = 'admin' AND status = 'active'`;
  
  const params = excludeUserId ? [excludeUserId] : [];
  const result = await pool.query(query, params);
  
  return parseInt(result.rows[0].count, 10) > 0;
}

/**
 * Check if user is the last admin
 */
export async function isLastAdmin(userId) {
  const result = await pool.query(
    `SELECT COUNT(*) as count FROM staff WHERE role = 'admin' AND status = 'active'`
  );
  
  const totalAdmins = parseInt(result.rows[0].count, 10);
  
  if (totalAdmins <= 1) {
    // Check if this user is an admin
    const userResult = await pool.query(
      `SELECT role FROM staff WHERE id = $1`,
      [userId]
    );
    
    if (userResult.rows.length > 0 && userResult.rows[0].role === 'admin') {
      return true;
    }
  }
  
  return false;
}

/**
 * Validate username format and uniqueness
 */
export async function validateUsername(username, excludeUserId = null) {
  const errors = [];
  
  // Format validation
  if (!username || username.length < 3) {
    errors.push('Username must be at least 3 characters');
  }
  
  if (username && !/^[a-z0-9_]+$/.test(username)) {
    errors.push('Username must contain only lowercase letters, numbers, and underscores');
  }
  
  if (username && username.length > 50) {
    errors.push('Username must be at most 50 characters');
  }
  
  // Uniqueness check
  if (username && errors.length === 0) {
    const query = excludeUserId
      ? `SELECT id FROM staff WHERE username = $1 AND id != $2`
      : `SELECT id FROM staff WHERE username = $1`;
    
    const params = excludeUserId ? [username, excludeUserId] : [username];
    const result = await pool.query(query, params);
    
    if (result.rows.length > 0) {
      errors.push('Username already exists');
    }
  }
  
  return errors;
}

/**
 * Validate password strength
 */
export function validatePassword(password) {
  const errors = [];
  
  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }
  
  if (password && password.length > 100) {
    errors.push('Password must be at most 100 characters');
  }
  
  // Could add more rules like requiring numbers, special chars, etc.
  
  return errors;
}

/**
 * Validate phone number
 */
export async function validatePhone(phone, excludeUserId = null) {
  const errors = [];
  
  if (!phone) {
    errors.push('Phone number is required');
    return errors;
  }
  
  if (!/^\d{10}$/.test(phone)) {
    errors.push('Phone number must be exactly 10 digits');
  }
  
  // Uniqueness check
  if (phone && errors.length === 0) {
    const query = excludeUserId
      ? `SELECT id FROM staff WHERE phone = $1 AND id != $2`
      : `SELECT id FROM staff WHERE phone = $1`;
    
    const params = excludeUserId ? [phone, excludeUserId] : [phone];
    const result = await pool.query(query, params);
    
    if (result.rows.length > 0) {
      errors.push('Phone number already registered to another user');
    }
  }
  
  return errors;
}

export default {
  Roles,
  Permissions,
  hasPermission,
  isRoleHigherOrEqual,
  isAdmin,
  getRolePermissions,
  isValidRole,
  authenticate,
  authorize,
  adminOnly,
  selfOrAdmin,
  validateAdminExists,
  isLastAdmin,
  validateUsername,
  validatePassword,
  validatePhone
};
