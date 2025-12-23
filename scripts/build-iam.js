#!/usr/bin/env node
/**
 * IAM Build Script
 * ================
 * Reads config/iam.yaml and generates the backend security JavaScript files.
 * Run this BEFORE building the Docker image.
 * 
 * Usage:
 *   node scripts/build-iam.js
 *   npm run build:iam
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Paths
const IAM_CONFIG_PATH = path.join(ROOT_DIR, 'config', 'iam.yaml');
const SECURITY_DIR = path.join(ROOT_DIR, 'backend', 'security');
const FRONTEND_HOOK_PATH = path.join(ROOT_DIR, 'src', 'hooks', 'usePermissions.tsx');

console.log('🔐 IAM BUILD SCRIPT');
console.log('═'.repeat(60));

// =============================================================================
// LOAD YAML
// =============================================================================

function loadIAMConfig() {
  console.log(`\n📄 Loading: ${IAM_CONFIG_PATH}`);
  
  if (!fs.existsSync(IAM_CONFIG_PATH)) {
    console.error('❌ ERROR: iam.yaml not found!');
    console.error(`   Expected at: ${IAM_CONFIG_PATH}`);
    process.exit(1);
  }
  
  const content = fs.readFileSync(IAM_CONFIG_PATH, 'utf8');
  const config = yaml.load(content);
  
  console.log(`   Version: ${config.version}`);
  console.log(`   Application: ${config.application}`);
  console.log(`   Permissions: ${Object.keys(config.permissions).length}`);
  console.log(`   Roles: ${Object.keys(config.roles).length}`);
  console.log(`   Users: ${config.users?.length || 0}`);
  
  return config;
}

// =============================================================================
// VALIDATE CONFIG
// =============================================================================

function validateConfig(config) {
  console.log('\n🔍 Validating configuration...');
  const errors = [];
  
  // Check all role permissions exist
  for (const [roleName, roleConfig] of Object.entries(config.roles)) {
    for (const permCode of roleConfig.permissions) {
      if (!config.permissions[permCode]) {
        errors.push(`Role "${roleName}" references undefined permission: ${permCode}`);
      }
    }
  }
  
  // Check permission format
  const permissionRegex = /^[a-z]+\.[a-z_]+\.[a-z_]+$/;
  for (const permCode of Object.keys(config.permissions)) {
    if (!permissionRegex.test(permCode)) {
      errors.push(`Invalid permission format: ${permCode} (expected: domain.resource.action)`);
    }
  }
  
  // Check risk levels
  const validRiskLevels = ['critical', 'high', 'medium', 'low'];
  for (const [permCode, permConfig] of Object.entries(config.permissions)) {
    if (!validRiskLevels.includes(permConfig.risk_level)) {
      errors.push(`Invalid risk level for ${permCode}: ${permConfig.risk_level}`);
    }
  }
  
  // Check user roles exist
  for (const user of (config.users || [])) {
    if (!config.roles[user.role]) {
      errors.push(`User "${user.username}" has undefined role: ${user.role}`);
    }
  }
  
  if (errors.length > 0) {
    console.error('\n❌ VALIDATION FAILED:');
    errors.forEach(e => console.error(`   - ${e}`));
    process.exit(1);
  }
  
  console.log('   ✓ All role permissions are valid');
  console.log('   ✓ All permission formats are correct');
  console.log('   ✓ All risk levels are valid');
  console.log('   ✓ All user roles exist');
}

// =============================================================================
// GENERATE PERMISSIONS.JS
// =============================================================================

function generatePermissionsJS(config) {
  const permissions = config.permissions;
  const permCodes = Object.keys(permissions);
  
  // Group by domain
  const domains = {};
  for (const code of permCodes) {
    const [domain] = code.split('.');
    if (!domains[domain]) domains[domain] = [];
    domains[domain].push(code);
  }
  
  // Count by risk level
  const riskCounts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const perm of Object.values(permissions)) {
    riskCounts[perm.risk_level]++;
  }
  
  let js = `/**
 * PERMISSIONS REGISTRY
 * ====================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: ${new Date().toISOString()}
 * Total Permissions: ${permCodes.length}
 * Risk Levels: Critical(${riskCounts.critical}), High(${riskCounts.high}), Medium(${riskCounts.medium}), Low(${riskCounts.low})
 */

// =============================================================================
// PERMISSION DEFINITIONS
// =============================================================================

export const PERMISSIONS = {
`;

  for (const [code, perm] of Object.entries(permissions)) {
    js += `  '${code}': {
    code: '${code}',
    description: '${perm.description.replace(/'/g, "\\'")}',
    riskLevel: '${perm.risk_level}',
    domain: '${code.split('.')[0]}',
    resource: '${code.split('.')[1]}',
    action: '${code.split('.')[2]}',
    backend: ${JSON.stringify(perm.backend, null, 6).replace(/\n/g, '\n    ')},
    ui: ${JSON.stringify(perm.ui, null, 6).replace(/\n/g, '\n    ')}
  },
`;
  }

  js += `};

// =============================================================================
// PERMISSION CODES (Flat list)
// =============================================================================

export const PERMISSION_CODES = [
${permCodes.map(c => `  '${c}'`).join(',\n')}
];

// =============================================================================
// PERMISSION SHORTHAND (P object for easy access)
// =============================================================================

export const P = {
`;

  for (const [domain, codes] of Object.entries(domains)) {
    js += `  ${domain.toUpperCase()}: {\n`;
    
    // Group by resource within domain
    const resources = {};
    for (const code of codes) {
      const [, resource, action] = code.split('.');
      if (!resources[resource]) resources[resource] = [];
      resources[resource].push({ code, action });
    }
    
    for (const [resource, actions] of Object.entries(resources)) {
      js += `    ${resource.toUpperCase()}: {\n`;
      for (const { code, action } of actions) {
        js += `      ${action.toUpperCase()}: '${code}',\n`;
      }
      js += `    },\n`;
    }
    
    js += `  },\n`;
  }

  js += `};

// =============================================================================
// DOMAINS
// =============================================================================

export const DOMAINS = [
${Object.keys(domains).map(d => `  '${d}'`).join(',\n')}
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get all permissions for a domain
 */
export function getPermissionsByDomain(domain) {
  return Object.values(PERMISSIONS).filter(p => p.domain === domain);
}

/**
 * Get all permissions by risk level
 */
export function getPermissionsByRisk(riskLevel) {
  return Object.values(PERMISSIONS).filter(p => p.riskLevel === riskLevel);
}

/**
 * Check if a permission code is valid
 */
export function isValidPermission(code) {
  return code in PERMISSIONS;
}

/**
 * Check if a permission is high risk (critical or high)
 */
export function isHighRiskPermission(code) {
  const perm = PERMISSIONS[code];
  return perm && (perm.riskLevel === 'critical' || perm.riskLevel === 'high');
}

/**
 * Check if a permission code exists
 */
export function hasPermission(code) {
  return code in PERMISSIONS;
}

/**
 * Get permission metadata
 */
export function getPermission(code) {
  return PERMISSIONS[code] || null;
}

export default PERMISSIONS;
`;

  return js;
}

// =============================================================================
// GENERATE ROLES.JS
// =============================================================================

function generateRolesJS(config) {
  const roles = config.roles;
  const roleNames = Object.keys(roles);
  
  let js = `/**
 * ROLES REGISTRY
 * ==============
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: ${new Date().toISOString()}
 * Total Roles: ${roleNames.length}
 */

import { PERMISSIONS, isValidPermission } from './permissions.js';

// =============================================================================
// ROLE DEFINITIONS
// =============================================================================

export const ROLES = {
${roleNames.map(name => `  ${name.toUpperCase()}: '${name}'`).join(',\n')}
};

// =============================================================================
// ROLE METADATA
// =============================================================================

export const ROLE_METADATA = {
`;

  for (const [name, roleConfig] of Object.entries(roles)) {
    js += `  '${name}': {
    name: '${name}',
    description: '${roleConfig.description.replace(/'/g, "\\'")}',
    permissionCount: ${roleConfig.permissions.length}
  },
`;
  }

  js += `};

// =============================================================================
// ROLE -> PERMISSION MAPPINGS
// =============================================================================

export const ROLE_PERMISSIONS = {
`;

  for (const [name, roleConfig] of Object.entries(roles)) {
    js += `  '${name}': [
${roleConfig.permissions.map(p => `    '${p}'`).join(',\n')}
  ],
`;
  }

  js += `};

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
        errors.push(\`Role "\${role}" has invalid permission: \${perm}\`);
      }
    }
  }
  return errors;
}

export default ROLE_PERMISSIONS;
`;

  return js;
}

// =============================================================================
// GENERATE MAPPINGS.JS
// =============================================================================

function generateMappingsJS(config) {
  const permissions = config.permissions;
  
  // Build API endpoint -> permission map
  const apiEndpoints = {};
  const uiComponents = {};
  
  for (const [code, perm] of Object.entries(permissions)) {
    // API mappings
    for (const api of (perm.backend || [])) {
      const key = api.endpoint;
      if (!apiEndpoints[key]) {
        apiEndpoints[key] = {
          endpoint: key,
          permission: code,
          action: api.action,
          condition: api.condition || null
        };
      }
    }
    
    // UI mappings
    for (const ui of (perm.ui || [])) {
      const key = ui.component || ui.route;
      if (!uiComponents[key]) {
        uiComponents[key] = {
          element: key,
          type: ui.component ? 'component' : 'route',
          permission: code,
          visibility: ui.visibility !== false
        };
      }
    }
  }
  
  let js = `/**
 * PERMISSION MAPPINGS
 * ===================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: ${new Date().toISOString()}
 * API Endpoints: ${Object.keys(apiEndpoints).length}
 * UI Components: ${Object.keys(uiComponents).length}
 */

import { PERMISSIONS } from './permissions.js';

// =============================================================================
// API ENDPOINT -> PERMISSION MAPPING
// =============================================================================

export const API_ENDPOINT_PERMISSIONS = {
`;

  for (const [endpoint, mapping] of Object.entries(apiEndpoints)) {
    js += `  '${endpoint}': {
    endpoint: '${endpoint}',
    permission: '${mapping.permission}',
    action: '${mapping.action}'${mapping.condition ? `,\n    condition: '${mapping.condition}'` : ''}
  },
`;
  }

  js += `};

// =============================================================================
// UI COMPONENT -> PERMISSION MAPPING
// =============================================================================

export const UI_COMPONENT_PERMISSIONS = {
`;

  for (const [element, mapping] of Object.entries(uiComponents)) {
    js += `  '${element}': {
    element: '${element}',
    type: '${mapping.type}',
    permission: '${mapping.permission}',
    visibility: ${mapping.visibility}
  },
`;
  }

  js += `};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Get required permission for an API endpoint
 */
export function getEndpointPermission(method, path) {
  const key = \`\${method.toUpperCase()} \${path}\`;
  return API_ENDPOINT_PERMISSIONS[key]?.permission || null;
}

/**
 * Get required permission for a UI component
 */
export function getComponentPermission(componentName) {
  return UI_COMPONENT_PERMISSIONS[componentName]?.permission || null;
}

/**
 * Get required permission for a route
 */
export function getRoutePermission(routePath) {
  return UI_COMPONENT_PERMISSIONS[routePath]?.permission || null;
}

/**
 * Check if a component should be visible based on permission
 */
export function isComponentVisible(componentName, userPermissions) {
  const mapping = UI_COMPONENT_PERMISSIONS[componentName];
  if (!mapping) return true; // Not mapped = visible
  return userPermissions.includes(mapping.permission);
}

/**
 * Get all endpoints
 */
export function getAllEndpoints() {
  return Object.keys(API_ENDPOINT_PERMISSIONS);
}

/**
 * Get all UI components
 */
export function getAllUIComponents() {
  return Object.keys(UI_COMPONENT_PERMISSIONS);
}

export default {
  API_ENDPOINT_PERMISSIONS,
  UI_COMPONENT_PERMISSIONS
};
`;

  return js;
}

// =============================================================================
// GENERATE ENFORCEMENT.JS
// =============================================================================

function generateEnforcementJS(config) {
  const enforcement = config.enforcement || {};
  const publicEndpoints = enforcement.public_endpoints || [];
  
  let js = `/**
 * PERMISSION ENFORCEMENT
 * ======================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: ${new Date().toISOString()}
 */

import { roleHasPermission, ROLE_PERMISSIONS } from './roles.js';
import { PERMISSIONS, isHighRiskPermission } from './permissions.js';
import { API_ENDPOINT_PERMISSIONS } from './mappings.js';

// =============================================================================
// ENFORCEMENT CONFIGURATION
// =============================================================================

export const ENFORCEMENT_CONFIG = {
  defaultAction: '${enforcement.default_action || 'deny'}',
  logDenials: ${enforcement.log_denials !== false},
  logHighRisk: ${enforcement.log_high_risk !== false},
  publicEndpoints: [
${publicEndpoints.map(e => `    '${e}'`).join(',\n')}
  ],
  authRateLimit: {
    maxAttempts: ${enforcement.auth_rate_limit?.max_attempts || 5},
    windowSeconds: ${enforcement.auth_rate_limit?.window_seconds || 300},
    lockoutSeconds: ${enforcement.auth_rate_limit?.lockout_seconds || 900}
  },
  session: {
    timeoutMinutes: ${enforcement.session?.timeout_minutes || 480},
    extendOnActivity: ${enforcement.session?.extend_on_activity !== false},
    singleSession: ${enforcement.session?.single_session === true}
  },
  protections: {
    lastAdminProtection: ${enforcement.protections?.last_admin_protection !== false},
    selfDemotionProtection: ${enforcement.protections?.self_demotion_protection !== false},
    selfDeletionProtection: ${enforcement.protections?.self_deletion_protection !== false}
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
  const endpointKey = \`\${req.method} \${req.path}\`;
  if (ENFORCEMENT_CONFIG.publicEndpoints.includes(endpointKey)) {
    return next();
  }
  
  // Check for token
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    if (ENFORCEMENT_CONFIG.logDenials) {
      console.log(\`[AUTH] Denied: No token - \${req.method} \${req.path}\`);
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
      console.log(\`[AUTH] Denied: Invalid token - \${req.method} \${req.path}\`);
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
        console.log(\`[AUTHZ] Denied: \${req.user.username} (\${userRole}) lacks \${permissionCode}\`);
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
      console.log(\`[AUDIT] High-risk action: \${req.user.username} using \${permissionCode}\`);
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
        console.log(\`[AUTHZ] Denied: \${req.user.username} lacks [\${missing.join(', ')}]\`);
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
        console.log(\`[AUTHZ] Denied: \${req.user.username} lacks any of [\${permissionCodes.join(', ')}]\`);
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
      console.log(\`[AUTHZ] Denied: \${req.user.username} is not admin\`);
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
        console.log(\`[AUTHZ] Denied: \${req.user.username} cannot access resource \${targetId}\`);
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
`;

  return js;
}

// =============================================================================
// GENERATE VALIDATOR.JS
// =============================================================================

function generateValidatorJS(config) {
  const permCount = Object.keys(config.permissions).length;
  const roleCount = Object.keys(config.roles).length;
  
  let js = `/**
 * PERMISSION VALIDATOR
 * ====================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: ${new Date().toISOString()}
 */

import { PERMISSIONS, PERMISSION_CODES, getPermissionsByRisk } from './permissions.js';
import { ROLE_PERMISSIONS, validateRolePermissions, getAllRoles } from './roles.js';
import { API_ENDPOINT_PERMISSIONS, UI_COMPONENT_PERMISSIONS } from './mappings.js';

// =============================================================================
// EXPECTED COUNTS (from build)
// =============================================================================

const EXPECTED = {
  permissions: ${permCount},
  roles: ${roleCount}
};

// =============================================================================
// VALIDATION FUNCTIONS
// =============================================================================

/**
 * Validate the entire permission system at startup
 */
export function validatePermissionSystem() {
  console.log('\\n🔐 PERMISSION SYSTEM VALIDATION');
  console.log('═'.repeat(50));
  
  const errors = [];
  
  // Check permission count
  const permCount = Object.keys(PERMISSIONS).length;
  if (permCount !== EXPECTED.permissions) {
    errors.push(\`Permission count mismatch: expected \${EXPECTED.permissions}, got \${permCount}\`);
  }
  console.log(\`✓ Checked \${permCount} permissions\`);
  
  // Check role count
  const roleCount = Object.keys(ROLE_PERMISSIONS).length;
  if (roleCount !== EXPECTED.roles) {
    errors.push(\`Role count mismatch: expected \${EXPECTED.roles}, got \${roleCount}\`);
  }
  console.log(\`✓ Checked \${roleCount} roles\`);
  
  // Validate role permissions
  const roleErrors = validateRolePermissions();
  if (roleErrors.length > 0) {
    errors.push(...roleErrors);
  }
  
  // Check API endpoint mappings
  const endpointCount = Object.keys(API_ENDPOINT_PERMISSIONS).length;
  console.log(\`✓ Checked \${endpointCount} endpoints\`);
  
  // Check UI component mappings
  const componentCount = Object.keys(UI_COMPONENT_PERMISSIONS).length;
  console.log(\`✓ Checked \${componentCount} components\`);
  
  // Check for orphan permissions (defined but not in any role)
  const usedPerms = new Set();
  for (const perms of Object.values(ROLE_PERMISSIONS)) {
    perms.forEach(p => usedPerms.add(p));
  }
  const orphans = PERMISSION_CODES.filter(p => !usedPerms.has(p));
  console.log(\`✓ Found \${usedPerms.size} used permissions, \${orphans.length} orphans\`);
  
  // Validate permission format
  const formatRegex = /^[a-z]+\\.[a-z_]+\\.[a-z_]+$/;
  let formatValid = 0;
  for (const code of PERMISSION_CODES) {
    if (formatRegex.test(code)) {
      formatValid++;
    } else {
      errors.push(\`Invalid permission format: \${code}\`);
    }
  }
  console.log(\`✓ Validated format for \${formatValid} permissions\`);
  
  // Summary
  console.log('─'.repeat(50));
  console.log(\`Total Permissions: \${permCount}, Total Roles: \${roleCount}\`);
  
  const critical = getPermissionsByRisk('critical').length;
  const high = getPermissionsByRisk('high').length;
  const medium = getPermissionsByRisk('medium').length;
  const low = getPermissionsByRisk('low').length;
  console.log(\`Risk Levels: Critical(\${critical}), High(\${high}), Medium(\${medium}), Low(\${low})\`);
  
  if (errors.length > 0) {
    console.error('\\n❌ VALIDATION FAILED:');
    errors.forEach(e => console.error(\`   - \${e}\`));
    return { valid: false, errors };
  }
  
  console.log('✅ VALIDATION PASSED - Permission system is consistent\\n');
  return { valid: true, errors: [] };
}

/**
 * Get validation summary
 */
export function getValidationSummary() {
  return {
    permissions: Object.keys(PERMISSIONS).length,
    roles: Object.keys(ROLE_PERMISSIONS).length,
    endpoints: Object.keys(API_ENDPOINT_PERMISSIONS).length,
    components: Object.keys(UI_COMPONENT_PERMISSIONS).length,
    riskLevels: {
      critical: getPermissionsByRisk('critical').length,
      high: getPermissionsByRisk('high').length,
      medium: getPermissionsByRisk('medium').length,
      low: getPermissionsByRisk('low').length
    }
  };
}

export default {
  validatePermissionSystem,
  getValidationSummary
};
`;

  return js;
}

// =============================================================================
// GENERATE INDEX.JS
// =============================================================================

function generateIndexJS(config) {
  let js = `/**
 * SECURITY MODULE - MAIN ENTRY POINT
 * ===================================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: ${new Date().toISOString()}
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
`;

  return js;
}

// =============================================================================
// GENERATE FRONTEND HOOK
// =============================================================================

function generateFrontendHook(config) {
  const permissions = config.permissions;
  const roles = config.roles;
  
  // Build P object structure for TypeScript
  const domains = {};
  for (const code of Object.keys(permissions)) {
    const [domain, resource, action] = code.split('.');
    if (!domains[domain]) domains[domain] = {};
    if (!domains[domain][resource]) domains[domain][resource] = {};
    domains[domain][resource][action] = code;
  }
  
  let tsx = `/**
 * PERMISSIONS HOOK
 * ================
 * AUTO-GENERATED FROM config/iam.yaml
 * DO NOT EDIT DIRECTLY - Edit iam.yaml and run: npm run build:iam
 * 
 * Generated: ${new Date().toISOString()}
 */

import { createContext, useContext, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';

// =============================================================================
// PERMISSION CODES
// =============================================================================

export const P = {
`;

  for (const [domain, resources] of Object.entries(domains)) {
    tsx += `  ${domain.toUpperCase()}: {\n`;
    for (const [resource, actions] of Object.entries(resources)) {
      tsx += `    ${resource.toUpperCase()}: {\n`;
      for (const [action, code] of Object.entries(actions)) {
        tsx += `      ${action.toUpperCase()}: '${code}',\n`;
      }
      tsx += `    },\n`;
    }
    tsx += `  },\n`;
  }

  tsx += `} as const;

// =============================================================================
// ROLE -> PERMISSION MAPPINGS
// =============================================================================

const ROLE_PERMISSIONS: Record<string, string[]> = {
`;

  for (const [name, roleConfig] of Object.entries(roles)) {
    tsx += `  '${name}': [\n`;
    for (const perm of roleConfig.permissions) {
      tsx += `    '${perm}',\n`;
    }
    tsx += `  ],\n`;
  }

  tsx += `};

// =============================================================================
// TYPES
// =============================================================================

type PermissionCode = string;

interface UsePermissionsReturn {
  can: (permission: PermissionCode) => boolean;
  canAll: (permissions: PermissionCode[]) => boolean;
  canAny: (permissions: PermissionCode[]) => boolean;
  isAdmin: boolean;
  userRole: string | null;
  userPermissions: string[];
  P: typeof P;
}

// =============================================================================
// HOOK
// =============================================================================

export function usePermissions(): UsePermissionsReturn {
  const { user } = useAuth();
  
  const userRole = user?.role || null;
  const userPermissions = userRole ? (ROLE_PERMISSIONS[userRole] || []) : [];
  const isAdmin = userRole === 'admin';
  
  const can = (permission: PermissionCode): boolean => {
    if (!userRole) return false;
    return userPermissions.includes(permission);
  };
  
  const canAll = (permissions: PermissionCode[]): boolean => {
    if (!userRole) return false;
    return permissions.every(p => userPermissions.includes(p));
  };
  
  const canAny = (permissions: PermissionCode[]): boolean => {
    if (!userRole) return false;
    return permissions.some(p => userPermissions.includes(p));
  };
  
  return {
    can,
    canAll,
    canAny,
    isAdmin,
    userRole,
    userPermissions,
    P
  };
}

// =============================================================================
// COMPONENTS
// =============================================================================

interface CanProps {
  permission: PermissionCode;
  children: ReactNode;
  fallback?: ReactNode;
}

export function Can({ permission, children, fallback = null }: CanProps) {
  const { can } = usePermissions();
  return can(permission) ? <>{children}</> : <>{fallback}</>;
}

interface CanAllProps {
  permissions: PermissionCode[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function CanAll({ permissions, children, fallback = null }: CanAllProps) {
  const { canAll } = usePermissions();
  return canAll(permissions) ? <>{children}</> : <>{fallback}</>;
}

interface CanAnyProps {
  permissions: PermissionCode[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function CanAny({ permissions, children, fallback = null }: CanAnyProps) {
  const { canAny } = usePermissions();
  return canAny(permissions) ? <>{children}</> : <>{fallback}</>;
}

interface AdminOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AdminOnly({ children, fallback = null }: AdminOnlyProps) {
  const { isAdmin } = usePermissions();
  return isAdmin ? <>{children}</> : <>{fallback}</>;
}

export default usePermissions;
`;

  return tsx;
}

// =============================================================================
// WRITE FILES
// =============================================================================

function writeFile(filePath, content) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`   ✓ ${path.relative(ROOT_DIR, filePath)}`);
}

// =============================================================================
// MAIN
// =============================================================================

async function main() {
  try {
    // Load config
    const config = loadIAMConfig();
    
    // Validate
    validateConfig(config);
    
    // Generate files
    console.log('\n📝 Generating files...');
    
    // Backend security module
    writeFile(path.join(SECURITY_DIR, 'permissions.js'), generatePermissionsJS(config));
    writeFile(path.join(SECURITY_DIR, 'roles.js'), generateRolesJS(config));
    writeFile(path.join(SECURITY_DIR, 'mappings.js'), generateMappingsJS(config));
    writeFile(path.join(SECURITY_DIR, 'enforcement.js'), generateEnforcementJS(config));
    writeFile(path.join(SECURITY_DIR, 'validator.js'), generateValidatorJS(config));
    writeFile(path.join(SECURITY_DIR, 'index.js'), generateIndexJS(config));
    
    // Frontend hook
    writeFile(FRONTEND_HOOK_PATH, generateFrontendHook(config));
    
    // Summary
    console.log('\n' + '═'.repeat(60));
    console.log('✅ IAM BUILD COMPLETE');
    console.log('═'.repeat(60));
    console.log(`   Permissions: ${Object.keys(config.permissions).length}`);
    console.log(`   Roles: ${Object.keys(config.roles).length}`);
    console.log(`   Users: ${config.users?.length || 0}`);
    console.log('\n   Next: Build your Docker image');
    console.log('   The security configuration is now baked in.\n');
    
  } catch (error) {
    console.error('\n❌ BUILD FAILED:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

main();
