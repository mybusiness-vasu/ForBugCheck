/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PERMISSION ENFORCEMENT MIDDLEWARE
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * CRITICAL SECURITY FILE - DO NOT MODIFY WITHOUT SECURITY REVIEW
 * 
 * This file provides middleware for enforcing the permission taxonomy.
 * 
 * Key principles:
 * 1. FAIL-CLOSED: Any undefined or unmapped permission = DENY
 * 2. All access decisions are logged
 * 3. No implicit permissions - everything is explicit
 * 
 * Last Updated: 2025-12-24
 * Security Level: CRITICAL
 */

import { pool } from '../db.js';
import { errorResponse, sendResponse } from '../utils/responses.js';
import { PERMISSIONS, PERMISSION_CODES, isValidPermission, getPermission } from './permissions.js';
import { ROLES, ROLE_PERMISSIONS, roleHasPermission, isValidRole, getRolePermissions } from './roles.js';
import { API_ENDPOINT_PERMISSIONS, getEndpointPermissions } from './mappings.js';

// ═══════════════════════════════════════════════════════════════════════════════
// ERROR CODES
// ═══════════════════════════════════════════════════════════════════════════════

export const AuthErrorCodes = Object.freeze({
  AUTH_REQUIRED: 'AUTH_REQUIRED',
  INVALID_USER: 'INVALID_USER',
  ACCOUNT_INACTIVE: 'ACCOUNT_INACTIVE',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  INVALID_PERMISSION: 'INVALID_PERMISSION',
  ADMIN_REQUIRED: 'ADMIN_REQUIRED',
  SELF_ONLY: 'SELF_ONLY'
});

// ═══════════════════════════════════════════════════════════════════════════════
// AUTHENTICATION MIDDLEWARE
// ═══════════════════════════════════════════════════════════════════════════════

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
        AuthErrorCodes.AUTH_REQUIRED,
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
        AuthErrorCodes.INVALID_USER,
        null,
        401
      ));
    }
    
    const user = result.rows[0];
    
    // Check if user is active
    if (user.status !== 'active') {
      return sendResponse(res, errorResponse(
        'Account is inactive',
        AuthErrorCodes.ACCOUNT_INACTIVE,
        null,
        403
      ));
    }
    
    // Validate role
    if (!isValidRole(user.role)) {
      console.error(`SECURITY: User ${user.id} has invalid role: ${user.role}`);
      return sendResponse(res, errorResponse(
        'Invalid user configuration',
        AuthErrorCodes.INVALID_USER,
        null,
        403
      ));
    }
    
    // Attach user to request with permissions
    req.user = {
      id: user.id,
      employeeCode: user.employee_code,
      fullName: user.full_name,
      role: user.role,
      username: user.username,
      email: user.email,
      phone: user.phone,
      permissions: getRolePermissions(user.role)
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

// ═══════════════════════════════════════════════════════════════════════════════
// AUTHORIZATION MIDDLEWARE
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Authorization Middleware Factory
 * Creates middleware that checks for required permissions
 * 
 * FAIL-CLOSED: If permission is invalid or not found, DENY
 * 
 * @param {...string} requiredPermissions - Permissions required (ANY of them)
 */
export function requirePermission(...requiredPermissions) {
  // Validate permissions at middleware creation time
  for (const perm of requiredPermissions) {
    if (!isValidPermission(perm)) {
      throw new Error(`CRITICAL SECURITY ERROR: Invalid permission in middleware: '${perm}'`);
    }
  }
  
  return (req, res, next) => {
    if (!req.user) {
      return sendResponse(res, errorResponse(
        'Authentication required',
        AuthErrorCodes.AUTH_REQUIRED,
        null,
        401
      ));
    }
    
    const userRole = req.user.role;
    
    // Check for admin override
    if (roleHasPermission(userRole, 'admin.system.all')) {
      return next();
    }
    
    // Check if user has any of the required permissions
    const hasAnyPermission = requiredPermissions.some(permission => 
      roleHasPermission(userRole, permission)
    );
    
    if (!hasAnyPermission) {
      // Log the denied access attempt
      console.warn(`SECURITY: Permission denied for user ${req.user.id} (${req.user.role}). ` +
        `Required: ${requiredPermissions.join(' OR ')}. Path: ${req.method} ${req.path}`);
      
      return sendResponse(res, errorResponse(
        'Access denied. Insufficient permissions.',
        AuthErrorCodes.PERMISSION_DENIED,
        {
          required: requiredPermissions,
          userRole: userRole
        },
        403
      ));
    }
    
    next();
  };
}

/**
 * Require ALL specified permissions (AND logic)
 * @param {...string} requiredPermissions 
 */
export function requireAllPermissions(...requiredPermissions) {
  // Validate permissions at middleware creation time
  for (const perm of requiredPermissions) {
    if (!isValidPermission(perm)) {
      throw new Error(`CRITICAL SECURITY ERROR: Invalid permission in middleware: '${perm}'`);
    }
  }
  
  return (req, res, next) => {
    if (!req.user) {
      return sendResponse(res, errorResponse(
        'Authentication required',
        AuthErrorCodes.AUTH_REQUIRED,
        null,
        401
      ));
    }
    
    const userRole = req.user.role;
    
    // Check for admin override
    if (roleHasPermission(userRole, 'admin.system.all')) {
      return next();
    }
    
    // Check if user has ALL required permissions
    const missingPermissions = requiredPermissions.filter(permission => 
      !roleHasPermission(userRole, permission)
    );
    
    if (missingPermissions.length > 0) {
      console.warn(`SECURITY: Permission denied for user ${req.user.id} (${req.user.role}). ` +
        `Missing: ${missingPermissions.join(', ')}. Path: ${req.method} ${req.path}`);
      
      return sendResponse(res, errorResponse(
        'Access denied. Insufficient permissions.',
        AuthErrorCodes.PERMISSION_DENIED,
        {
          required: requiredPermissions,
          missing: missingPermissions,
          userRole: userRole
        },
        403
      ));
    }
    
    next();
  };
}

/**
 * Admin Only Middleware
 * Requires admin.system.all permission
 */
export function adminOnly(req, res, next) {
  if (!req.user) {
    return sendResponse(res, errorResponse(
      'Authentication required',
      AuthErrorCodes.AUTH_REQUIRED,
      null,
      401
    ));
  }
  
  if (req.user.role !== ROLES.ADMIN) {
    console.warn(`SECURITY: Admin access denied for user ${req.user.id} (${req.user.role}). ` +
      `Path: ${req.method} ${req.path}`);
    
    return sendResponse(res, errorResponse(
      'Admin access required',
      AuthErrorCodes.ADMIN_REQUIRED,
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
        AuthErrorCodes.AUTH_REQUIRED,
        null,
        401
      ));
    }
    
    // Admin can access anything
    if (req.user.role === ROLES.ADMIN || roleHasPermission(req.user.role, 'admin.system.all')) {
      return next();
    }
    
    const targetUserId = getTargetUserId(req);
    const currentUserId = req.user.id;
    
    // Allow if accessing own resource
    if (parseInt(targetUserId, 10) === currentUserId) {
      return next();
    }
    
    console.warn(`SECURITY: Self-only access denied for user ${req.user.id}. ` +
      `Attempted to access user ${targetUserId}. Path: ${req.method} ${req.path}`);
    
    return sendResponse(res, errorResponse(
      'Access denied. You can only access your own resources.',
      AuthErrorCodes.SELF_ONLY,
      null,
      403
    ));
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// AUTOMATIC ENDPOINT PROTECTION MIDDLEWARE
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Automatic permission enforcement based on endpoint mapping
 * FAIL-CLOSED: Unmapped endpoints are denied
 */
export function enforceEndpointPermissions(req, res, next) {
  const method = req.method;
  const path = req.path;
  
  // Get endpoint configuration
  const endpointConfig = getEndpointPermissions(method, path);
  
  if (!endpointConfig) {
    // FAIL-CLOSED: Unmapped endpoint
    console.error(`SECURITY: Unmapped endpoint accessed: ${method} ${path}`);
    return sendResponse(res, errorResponse(
      'Endpoint not found or not authorized',
      'ENDPOINT_NOT_MAPPED',
      null,
      404
    ));
  }
  
  // Check if authentication is required
  if (!endpointConfig.authentication) {
    return next(); // Public endpoint
  }
  
  // Ensure user is authenticated
  if (!req.user) {
    return sendResponse(res, errorResponse(
      'Authentication required',
      AuthErrorCodes.AUTH_REQUIRED,
      null,
      401
    ));
  }
  
  // Check permissions
  const requiredPermissions = endpointConfig.permissions;
  
  if (requiredPermissions.length === 0) {
    return next(); // No specific permissions required (but auth is)
  }
  
  // Check for admin override
  if (roleHasPermission(req.user.role, 'admin.system.all')) {
    return next();
  }
  
  // Check if user has any required permission
  const hasPermission = requiredPermissions.some(perm => 
    roleHasPermission(req.user.role, perm)
  );
  
  if (!hasPermission) {
    console.warn(`SECURITY: Endpoint permission denied for user ${req.user.id} (${req.user.role}). ` +
      `Endpoint: ${method} ${path}. Required: ${requiredPermissions.join(' OR ')}`);
    
    return sendResponse(res, errorResponse(
      'Access denied. Insufficient permissions.',
      AuthErrorCodes.PERMISSION_DENIED,
      {
        endpoint: `${method} ${path}`,
        required: requiredPermissions,
        userRole: req.user.role
      },
      403
    ));
  }
  
  next();
}

// ═══════════════════════════════════════════════════════════════════════════════
// PERMISSION CHECK HELPERS (for use in route handlers)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Check if the current user has a specific permission
 * @param {Object} req Express request with user attached
 * @param {string} permission Permission to check
 * @returns {boolean}
 */
export function userHasPermission(req, permission) {
  if (!req.user) return false;
  return roleHasPermission(req.user.role, permission);
}

/**
 * Check if the current user has all specified permissions
 * @param {Object} req Express request with user attached
 * @param {string[]} permissions Permissions to check
 * @returns {boolean}
 */
export function userHasAllPermissions(req, permissions) {
  if (!req.user) return false;
  return permissions.every(perm => roleHasPermission(req.user.role, perm));
}

/**
 * Check if the current user has any of the specified permissions
 * @param {Object} req Express request with user attached
 * @param {string[]} permissions Permissions to check
 * @returns {boolean}
 */
export function userHasAnyPermission(req, permissions) {
  if (!req.user) return false;
  return permissions.some(perm => roleHasPermission(req.user.role, perm));
}

/**
 * Check if user is accessing their own resource
 * @param {Object} req Express request with user attached
 * @param {string|number} resourceUserId User ID of the resource
 * @returns {boolean}
 */
export function isAccessingSelf(req, resourceUserId) {
  if (!req.user) return false;
  return req.user.id === parseInt(resourceUserId, 10);
}

/**
 * Check if user is admin
 * @param {Object} req Express request with user attached
 * @returns {boolean}
 */
export function isAdmin(req) {
  if (!req || !req.user) return false;
  return req.user.role === ROLES.ADMIN;
}

// ═══════════════════════════════════════════════════════════════════════════════
// LAST ADMIN PROTECTION
// ═══════════════════════════════════════════════════════════════════════════════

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

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  // Error codes
  AuthErrorCodes,
  
  // Middleware
  authenticate,
  requirePermission,
  requireAllPermissions,
  adminOnly,
  selfOrAdmin,
  enforceEndpointPermissions,
  
  // Helpers
  userHasPermission,
  userHasAllPermissions,
  userHasAnyPermission,
  isAccessingSelf,
  isAdmin,
  
  // Admin protection
  validateAdminExists,
  isLastAdmin,
  
  // Re-exports from other modules
  ROLES,
  PERMISSIONS,
  roleHasPermission,
  getRolePermissions
};
