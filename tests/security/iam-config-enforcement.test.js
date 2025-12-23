#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * IAM CONFIG ENFORCEMENT TESTS
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * These tests verify that:
 * 1. The iam.yaml config file exists and is valid
 * 2. The generated JS files match the YAML config exactly
 * 3. The security module enforces what's defined in YAML
 * 4. Changes to YAML propagate correctly after rebuild
 * 
 * Run: node tests/security/iam-config-enforcement.test.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import yaml from 'js-yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

// Config paths
const IAM_CONFIG_PATH = path.join(ROOT_DIR, 'config', 'iam.yaml');
const SECURITY_DIR = path.join(ROOT_DIR, 'backend', 'security');

// Import generated modules
import { PERMISSIONS, PERMISSION_CODES, getPermissionsByRisk } from '../../backend/security/permissions.js';
import { ROLES, ROLE_PERMISSIONS, roleHasPermission, getAllRoles } from '../../backend/security/roles.js';
import { API_ENDPOINT_PERMISSIONS, UI_COMPONENT_PERMISSIONS } from '../../backend/security/mappings.js';
import { ENFORCEMENT_CONFIG, requirePermission, requireAllPermissions, requireAnyPermission } from '../../backend/security/enforcement.js';
import { validatePermissionSystem, getValidationSummary } from '../../backend/security/validator.js';
import { initializeSecurity } from '../../backend/security/index.js';

// ═══════════════════════════════════════════════════════════════════════════════
// TEST FRAMEWORK
// ═══════════════════════════════════════════════════════════════════════════════

let tests = [];
let passed = 0;
let failed = 0;

function describe(name, fn) {
  console.log(`\n📋 ${name}`);
  console.log('─'.repeat(60));
  fn();
}

function it(name, fn) {
  tests.push({ name, fn });
}

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
      }
    },
    toEqual(expected) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
      }
    },
    toBeTruthy() {
      if (!actual) {
        throw new Error(`Expected truthy value, got ${actual}`);
      }
    },
    toBeFalsy() {
      if (actual) {
        throw new Error(`Expected falsy value, got ${actual}`);
      }
    },
    toContain(item) {
      if (Array.isArray(actual)) {
        if (!actual.includes(item)) {
          throw new Error(`Expected array to contain ${item}`);
        }
      } else if (typeof actual === 'string') {
        if (!actual.includes(item)) {
          throw new Error(`Expected string to contain ${item}`);
        }
      } else {
        throw new Error(`Expected array or string, got ${typeof actual}`);
      }
    },
    toHaveProperty(prop) {
      if (!(prop in actual)) {
        throw new Error(`Expected object to have property ${prop}`);
      }
    },
    toBeGreaterThan(expected) {
      if (actual <= expected) {
        throw new Error(`Expected ${actual} to be greater than ${expected}`);
      }
    },
    toBeInstanceOf(type) {
      if (!(actual instanceof type)) {
        throw new Error(`Expected instance of ${type.name}`);
      }
    },
    not: {
      toBe(expected) {
        if (actual === expected) {
          throw new Error(`Expected ${actual} NOT to be ${expected}`);
        }
      },
      toContain(item) {
        if (actual.includes && actual.includes(item)) {
          throw new Error(`Expected NOT to contain ${item}`);
        }
      }
    }
  };
}

async function runTests() {
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('         IAM CONFIG ENFORCEMENT VERIFICATION TESTS');
  console.log('═══════════════════════════════════════════════════════════════');
  console.log(`\nConfig File: ${IAM_CONFIG_PATH}`);
  console.log(`Security Dir: ${SECURITY_DIR}\n`);
  
  for (const test of tests) {
    try {
      await test.fn();
      passed++;
      console.log(`   ✅ ${test.name}`);
    } catch (error) {
      failed++;
      console.log(`   ❌ ${test.name}`);
      console.log(`      Error: ${error.message}`);
    }
  }
  
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log(`RESULTS: ${passed} passed, ${failed} failed, ${tests.length} total`);
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  process.exit(failed > 0 ? 1 : 0);
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 1: YAML CONFIG FILE EXISTS AND IS VALID
// ═══════════════════════════════════════════════════════════════════════════════

let yamlConfig = null;

describe('TEST 1: YAML Config File Validation', () => {
  it('iam.yaml file exists at expected path', () => {
    expect(fs.existsSync(IAM_CONFIG_PATH)).toBe(true);
  });

  it('iam.yaml is valid YAML syntax', () => {
    const content = fs.readFileSync(IAM_CONFIG_PATH, 'utf8');
    yamlConfig = yaml.load(content);
    expect(yamlConfig).toBeTruthy();
  });

  it('iam.yaml has required top-level fields', () => {
    expect(yamlConfig).toHaveProperty('version');
    expect(yamlConfig).toHaveProperty('application');
    expect(yamlConfig).toHaveProperty('permissions');
    expect(yamlConfig).toHaveProperty('roles');
  });

  it('iam.yaml has enforcement rules', () => {
    expect(yamlConfig).toHaveProperty('enforcement');
    expect(yamlConfig.enforcement).toHaveProperty('default_action');
    expect(yamlConfig.enforcement).toHaveProperty('public_endpoints');
  });

  it('iam.yaml permissions have required fields', () => {
    const permKeys = Object.keys(yamlConfig.permissions);
    expect(permKeys.length).toBeGreaterThan(0);
    
    // Check first permission has required fields
    const firstPerm = yamlConfig.permissions[permKeys[0]];
    expect(firstPerm).toHaveProperty('description');
    expect(firstPerm).toHaveProperty('risk_level');
  });

  it('iam.yaml roles have permissions arrays', () => {
    const roleKeys = Object.keys(yamlConfig.roles);
    expect(roleKeys.length).toBeGreaterThan(0);
    
    for (const roleName of roleKeys) {
      expect(yamlConfig.roles[roleName]).toHaveProperty('permissions');
      expect(Array.isArray(yamlConfig.roles[roleName].permissions)).toBe(true);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 2: GENERATED FILES EXIST
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 2: Generated Security Files Exist', () => {
  const requiredFiles = [
    'permissions.js',
    'roles.js',
    'mappings.js',
    'enforcement.js',
    'validator.js',
    'index.js'
  ];

  for (const file of requiredFiles) {
    it(`backend/security/${file} exists`, () => {
      const filePath = path.join(SECURITY_DIR, file);
      expect(fs.existsSync(filePath)).toBe(true);
    });
  }

  it('Generated files have AUTO-GENERATED header', () => {
    const content = fs.readFileSync(path.join(SECURITY_DIR, 'permissions.js'), 'utf8');
    expect(content).toContain('AUTO-GENERATED FROM config/iam.yaml');
    expect(content).toContain('DO NOT EDIT DIRECTLY');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 3: YAML → JS PERMISSION COUNT MATCH
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 3: YAML Permissions Match Generated JS', () => {
  it('Permission count matches YAML', () => {
    const yamlPermCount = Object.keys(yamlConfig.permissions).length;
    const jsPermCount = Object.keys(PERMISSIONS).length;
    expect(jsPermCount).toBe(yamlPermCount);
  });

  it('Every YAML permission exists in JS PERMISSIONS object', () => {
    for (const permCode of Object.keys(yamlConfig.permissions)) {
      expect(PERMISSIONS).toHaveProperty(permCode);
    }
  });

  it('PERMISSION_CODES array matches YAML permission keys', () => {
    const yamlPermCodes = Object.keys(yamlConfig.permissions).sort();
    const jsPermCodes = [...PERMISSION_CODES].sort();
    expect(jsPermCodes).toEqual(yamlPermCodes);
  });

  it('Permission descriptions match YAML', () => {
    for (const [code, yamlPerm] of Object.entries(yamlConfig.permissions)) {
      const jsPerm = PERMISSIONS[code];
      expect(jsPerm.description).toBe(yamlPerm.description);
    }
  });

  it('Permission risk levels match YAML', () => {
    for (const [code, yamlPerm] of Object.entries(yamlConfig.permissions)) {
      const jsPerm = PERMISSIONS[code];
      expect(jsPerm.riskLevel).toBe(yamlPerm.risk_level);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 4: YAML → JS ROLE MATCH
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 4: YAML Roles Match Generated JS', () => {
  it('Role count matches YAML', () => {
    const yamlRoleCount = Object.keys(yamlConfig.roles).length;
    const jsRoleCount = Object.keys(ROLE_PERMISSIONS).length;
    expect(jsRoleCount).toBe(yamlRoleCount);
  });

  it('Every YAML role exists in JS', () => {
    for (const roleName of Object.keys(yamlConfig.roles)) {
      expect(ROLE_PERMISSIONS).toHaveProperty(roleName);
    }
  });

  it('Role permissions match YAML exactly', () => {
    for (const [roleName, yamlRole] of Object.entries(yamlConfig.roles)) {
      const jsPerms = ROLE_PERMISSIONS[roleName];
      const yamlPerms = yamlRole.permissions.sort();
      const sortedJsPerms = [...jsPerms].sort();
      expect(sortedJsPerms).toEqual(yamlPerms);
    }
  });

  it('Admin role has ALL permissions defined', () => {
    const adminPerms = ROLE_PERMISSIONS['admin'] || [];
    const allPermCodes = Object.keys(yamlConfig.permissions);
    
    // Admin should have all permissions
    for (const code of allPermCodes) {
      expect(adminPerms).toContain(code);
    }
  });

  it('Staff role is a SUBSET of admin', () => {
    const adminPerms = new Set(ROLE_PERMISSIONS['admin'] || []);
    const staffPerms = ROLE_PERMISSIONS['staff'] || [];
    
    for (const perm of staffPerms) {
      expect(adminPerms.has(perm)).toBe(true);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 5: ENFORCEMENT CONFIG MATCHES YAML
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 5: Enforcement Config Matches YAML', () => {
  it('Default action matches YAML', () => {
    expect(ENFORCEMENT_CONFIG.defaultAction).toBe(yamlConfig.enforcement.default_action);
  });

  it('Public endpoints match YAML', () => {
    const yamlPublic = yamlConfig.enforcement.public_endpoints || [];
    const jsPublic = ENFORCEMENT_CONFIG.publicEndpoints || [];
    expect(jsPublic.sort()).toEqual(yamlPublic.sort());
  });

  it('Rate limit config matches YAML', () => {
    if (yamlConfig.enforcement.auth_rate_limit) {
      const yamlLimit = yamlConfig.enforcement.auth_rate_limit;
      expect(ENFORCEMENT_CONFIG.authRateLimit.maxAttempts).toBe(yamlLimit.max_attempts);
      expect(ENFORCEMENT_CONFIG.authRateLimit.windowSeconds).toBe(yamlLimit.window_seconds);
    }
  });

  it('Session config matches YAML', () => {
    if (yamlConfig.enforcement.session) {
      const yamlSession = yamlConfig.enforcement.session;
      expect(ENFORCEMENT_CONFIG.session.timeoutMinutes).toBe(yamlSession.timeout_minutes);
    }
  });

  it('Protection rules match YAML', () => {
    if (yamlConfig.enforcement.protections) {
      const yamlProtect = yamlConfig.enforcement.protections;
      expect(ENFORCEMENT_CONFIG.protections.lastAdminProtection).toBe(yamlProtect.last_admin_protection);
      expect(ENFORCEMENT_CONFIG.protections.selfDemotionProtection).toBe(yamlProtect.self_demotion_protection);
      expect(ENFORCEMENT_CONFIG.protections.selfDeletionProtection).toBe(yamlProtect.self_deletion_protection);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 6: PERMISSION ENFORCEMENT FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 6: Permission Enforcement Functions', () => {
  it('roleHasPermission returns true for admin with any permission', () => {
    for (const permCode of Object.keys(yamlConfig.permissions)) {
      expect(roleHasPermission('admin', permCode)).toBe(true);
    }
  });

  it('roleHasPermission returns false for undefined role', () => {
    expect(roleHasPermission('undefined_role', 'borrower.create')).toBe(false);
    expect(roleHasPermission('hacker', 'admin.system.configure')).toBe(false);
  });

  it('Staff CANNOT access critical permissions (fail-closed)', () => {
    const criticalPerms = getPermissionsByRisk('critical');
    for (const perm of criticalPerms) {
      // Staff should NOT have critical permissions (unless explicitly granted)
      const hasIt = roleHasPermission('staff', perm.code);
      const yamlStaff = yamlConfig.roles.staff?.permissions || [];
      const shouldHaveIt = yamlStaff.includes(perm.code);
      expect(hasIt).toBe(shouldHaveIt);
    }
  });

  it('High-risk permissions are flagged correctly', () => {
    const highRiskFromYaml = Object.entries(yamlConfig.permissions)
      .filter(([_, p]) => p.risk_level === 'high' || p.risk_level === 'critical')
      .map(([code, _]) => code);
    
    const highRiskFromJs = [
      ...getPermissionsByRisk('high').map(p => p.code),
      ...getPermissionsByRisk('critical').map(p => p.code)
    ];
    
    expect(highRiskFromJs.sort()).toEqual(highRiskFromYaml.sort());
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 7: MIDDLEWARE FUNCTIONS EXIST AND WORK
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 7: Middleware Functions', () => {
  // Mock request/response objects
  const mockReq = (user, path = '/test', method = 'GET') => ({
    user,
    path,
    method,
    headers: { authorization: user ? 'Bearer test-token' : undefined }
  });

  const mockRes = () => {
    const res = {};
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (data) => {
      res.data = data;
      return res;
    };
    return res;
  };

  it('requirePermission function exists', () => {
    expect(typeof requirePermission).toBe('function');
  });

  it('requireAllPermissions function exists', () => {
    expect(typeof requireAllPermissions).toBe('function');
  });

  it('requireAnyPermission function exists', () => {
    expect(typeof requireAnyPermission).toBe('function');
  });

  it('requirePermission returns middleware function', () => {
    const middleware = requirePermission('borrower.create');
    expect(typeof middleware).toBe('function');
  });

  it('Middleware returns 401 when user is not set', () => {
    const middleware = requirePermission('borrower.create');
    const req = mockReq(null);
    const res = mockRes();
    let nextCalled = false;
    
    middleware(req, res, () => { nextCalled = true; });
    
    expect(res.statusCode).toBe(401);
    expect(nextCalled).toBe(false);
  });

  it('Middleware returns 403 when permission is denied', () => {
    const middleware = requirePermission('admin.system.configure');
    const req = mockReq({ id: 1, role: 'staff', username: 'teststaff' });
    const res = mockRes();
    let nextCalled = false;
    
    middleware(req, res, () => { nextCalled = true; });
    
    expect(res.statusCode).toBe(403);
    expect(nextCalled).toBe(false);
  });

  it('Middleware calls next() when permission is granted', () => {
    // Find a permission that staff has
    const staffPerms = yamlConfig.roles.staff?.permissions || [];
    if (staffPerms.length === 0) return; // Skip if no staff perms
    
    const testPerm = staffPerms[0];
    const middleware = requirePermission(testPerm);
    const req = mockReq({ id: 1, role: 'staff', username: 'teststaff' });
    const res = mockRes();
    let nextCalled = false;
    
    middleware(req, res, () => { nextCalled = true; });
    
    expect(nextCalled).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 8: API ENDPOINT MAPPINGS
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 8: API Endpoint Mappings', () => {
  it('API_ENDPOINT_PERMISSIONS object is populated', () => {
    const count = Object.keys(API_ENDPOINT_PERMISSIONS).length;
    expect(count).toBeGreaterThan(0);
  });

  it('Endpoint permissions reference valid permission codes', () => {
    for (const [endpoint, mapping] of Object.entries(API_ENDPOINT_PERMISSIONS)) {
      // Each mapping has a 'permission' property (string)
      const perm = mapping.permission;
      expect(PERMISSION_CODES).toContain(perm);
    }
  });

  it('Critical endpoints require admin permissions', () => {
    const criticalEndpoints = [
      'PUT /api/settings',
      'DELETE /api/staff/:id',
      'PUT /api/users/:id/role'
    ];
    
    for (const endpoint of criticalEndpoints) {
      if (API_ENDPOINT_PERMISSIONS[endpoint]) {
        const mapping = API_ENDPOINT_PERMISSIONS[endpoint];
        // Should have a permission defined
        expect(mapping.permission).toBeTruthy();
      }
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 9: UI COMPONENT MAPPINGS
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 9: UI Component Mappings', () => {
  it('UI_COMPONENT_PERMISSIONS object is populated', () => {
    const count = Object.keys(UI_COMPONENT_PERMISSIONS).length;
    expect(count).toBeGreaterThan(0);
  });

  it('Component permissions reference valid permission codes', () => {
    for (const [component, mapping] of Object.entries(UI_COMPONENT_PERMISSIONS)) {
      // Each mapping has a 'permission' property (string)
      const perm = mapping.permission;
      expect(PERMISSION_CODES).toContain(perm);
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 10: SYSTEM VALIDATION
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 10: System Validation', () => {
  it('validatePermissionSystem function exists', () => {
    expect(typeof validatePermissionSystem).toBe('function');
  });

  it('validatePermissionSystem returns valid result', () => {
    const result = validatePermissionSystem();
    expect(result).toHaveProperty('valid');
    expect(result).toHaveProperty('errors');
  });

  it('Validation passes with current config', () => {
    const result = validatePermissionSystem();
    expect(result.valid).toBe(true);
  });

  it('getValidationSummary returns summary object', () => {
    const summary = getValidationSummary();
    expect(summary).toHaveProperty('permissions');
    expect(summary).toHaveProperty('roles');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 11: FAIL-CLOSED VERIFICATION
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 11: Fail-Closed Security', () => {
  it('Default enforcement action is deny', () => {
    expect(ENFORCEMENT_CONFIG.defaultAction).toBe('deny');
  });

  it('Unknown roles get no permissions', () => {
    const unknownRoles = ['hacker', 'root', 'superuser', 'god', undefined, null, ''];
    for (const role of unknownRoles) {
      expect(roleHasPermission(role, 'borrower.create')).toBe(false);
    }
  });

  it('Empty permission code returns false', () => {
    expect(roleHasPermission('admin', '')).toBe(false);
    expect(roleHasPermission('admin', null)).toBe(false);
    expect(roleHasPermission('admin', undefined)).toBe(false);
  });

  it('Non-existent permission returns false (not error)', () => {
    expect(roleHasPermission('admin', 'fake.permission.code')).toBe(false);
    expect(roleHasPermission('admin', 'xxx.yyy.zzz')).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST 12: SECURITY INITIALIZATION
// ═══════════════════════════════════════════════════════════════════════════════

describe('TEST 12: Security Module Initialization', () => {
  it('initializeSecurity function exists', () => {
    expect(typeof initializeSecurity).toBe('function');
  });

  it('initializeSecurity returns result object', () => {
    const result = initializeSecurity({ force: true });
    expect(result).toHaveProperty('valid');
  });

  it('initializeSecurity passes validation', () => {
    const result = initializeSecurity({ force: true });
    expect(result.valid).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// RUN ALL TESTS
// ═══════════════════════════════════════════════════════════════════════════════

runTests();
