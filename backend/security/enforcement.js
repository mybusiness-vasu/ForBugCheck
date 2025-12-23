/**
 * PERMISSION ENFORCEMENT
 * ======================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: 2025-12-23T22:43:22.896Z
 */

import { roleHasPermission, ROLE_PERMISSIONS } from './roles.js';
import { PERMISSIONS, isHighRiskPermission } from './permissions.js';
import { API_ENDPOINT_PERMISSIONS } from './mappings.js';

// =============================================================================
// ENFORCEMENT CONFIGURATION
// =============================================================================

export const ENFORCEMENT_CONFIG = {
  defaultAction: 'deny',
  logDenials: true,
  logHighRisk: true,
  publicEndpoints: [
    'POST /api/auth/login',
    'GET /api/health'
  ],
  authRateLimit: {
    maxAttempts: 5,
    windowSeconds: 300,
    lockoutSeconds: 900
  },
  session: {
    timeoutMinutes: 480,
    extendOnActivity: true,
    singleSession: false
  },
  protections: {
    lastAdminProtection: true,
    selfDemotionProtection: true,
    selfDeletionProtection: true
  }
};

// =============================================================================
// AUTHENTICATION MIDDLEWARE
// =============================================================================

/**
 * Verify JWT token and attach user to request
 */
export function authenticate(req, res, next) {
  // Check if public endpoint
  const endpointKey = `${req.method} ${req.path}`;
  if (ENFORCEMENT_CONFIG.publicEndpoints.includes(endpointKey)) {
    return next();
  }
  
  // Check for token
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    if (ENFORCEMENT_CONFIG.logDenials) {
      console.log(`[AUTH] Denied: No token - ${req.method} ${req.path}`);
    }
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
      code: 'AUTH_REQUIRED'
    });
  }
  
  // Verify token (implementation depends on your JWT setup)
  try {
    const token = authHeader.substring(7);
    // TODO: Verify JWT and extract user
    // req.user = verifyToken(token);
    next();
  } catch (error) {
    if (ENFORCEMENT_CONFIG.logDenials) {
      console.log(`[AUTH] Denied: Invalid token - ${req.method} ${req.path}`);
    }
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
      code: 'INVALID_TOKEN'
    });
  }
}

// =============================================================================
// AUTHORIZATION MIDDLEWARE
// =============================================================================

/**
 * Require a specific permission
 */
export function requirePermission(permissionCode) {
  return (req, res, next) => {
    // Must be authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }
    
    const userRole = req.user.role;
    
    // Check permission
    if (!roleHasPermission(userRole, permissionCode)) {
      if (ENFORCEMENT_CONFIG.logDenials) {
        console.log(`[AUTHZ] Denied: ${req.user.username} (${userRole}) lacks ${permissionCode}`);
      }
      return res.status(403).json({
        success: false,
        error: 'You do not have permission to perform this action',
        code: 'FORBIDDEN',
        requiredPermission: permissionCode
      });
    }
    
    // Log high-risk actions
    if (ENFORCEMENT_CONFIG.logHighRisk && isHighRiskPermission(permissionCode)) {
      console.log(`[AUDIT] High-risk action: ${req.user.username} using ${permissionCode}`);
    }
    
    next();
  };
}

/**
 * Require ALL of the specified permissions
 */
export function requireAllPermissions(permissionCodes) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }
    
    const userRole = req.user.role;
    const missing = permissionCodes.filter(p => !roleHasPermission(userRole, p));
    
    if (missing.length > 0) {
      if (ENFORCEMENT_CONFIG.logDenials) {
        console.log(`[AUTHZ] Denied: ${req.user.username} lacks [${missing.join(', ')}]`);
      }
      return res.status(403).json({
        success: false,
        error: 'You do not have all required permissions',
        code: 'FORBIDDEN',
        requiredPermissions: permissionCodes,
        missingPermissions: missing
      });
    }
    
    next();
  };
}

/**
 * Require ANY of the specified permissions
 */
export function requireAnyPermission(permissionCodes) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }
    
    const userRole = req.user.role;
    const hasAny = permissionCodes.some(p => roleHasPermission(userRole, p));
    
    if (!hasAny) {
      if (ENFORCEMENT_CONFIG.logDenials) {
        console.log(`[AUTHZ] Denied: ${req.user.username} lacks any of [${permissionCodes.join(', ')}]`);
      }
      return res.status(403).json({
        success: false,
        error: 'You do not have any of the required permissions',
        code: 'FORBIDDEN',
        requiredPermissions: permissionCodes
      });
    }
    
    next();
  };
}

/**
 * Admin-only middleware
 */
export function adminOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required',
      code: 'AUTH_REQUIRED'
    });
  }
  
  if (req.user.role !== 'admin') {
    if (ENFORCEMENT_CONFIG.logDenials) {
      console.log(`[AUTHZ] Denied: ${req.user.username} is not admin`);
    }
    return res.status(403).json({
      success: false,
      error: 'Administrator access required',
      code: 'ADMIN_REQUIRED'
    });
  }
  
  next();
}

/**
 * Self-or-admin middleware (user can access own resource, or admin can access any)
 */
export function selfOrAdmin(paramName = 'id') {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }
    
    const targetId = parseInt(req.params[paramName], 10);
    const isSelf = req.user.id === targetId;
    const isAdmin = req.user.role === 'admin';
    
    if (!isSelf && !isAdmin) {
      if (ENFORCEMENT_CONFIG.logDenials) {
        console.log(`[AUTHZ] Denied: ${req.user.username} cannot access resource ${targetId}`);
      }
      return res.status(403).json({
        success: false,
        error: 'You can only access your own resources',
        code: 'FORBIDDEN'
      });
    }
    
    next();
  };
}

/**
 * Check if current user is admin
 */
export function isAdmin(req) {
  return req?.user?.role === 'admin';
}

/**
 * Check if user has permission (non-middleware)
 */
export function checkPermission(user, permissionCode) {
  if (!user || !user.role) return false;
  return roleHasPermission(user.role, permissionCode);
}

export default {
  authenticate,
  requirePermission,
  requireAllPermissions,
  requireAnyPermission,
  adminOnly,
  selfOrAdmin,
  isAdmin,
  checkPermission,
  ENFORCEMENT_CONFIG
};
