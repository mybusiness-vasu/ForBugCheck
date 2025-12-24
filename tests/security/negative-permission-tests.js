#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * NEGATIVE TEST CASES FOR HIGH-RISK PERMISSIONS
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * SECURITY RULE 9: High-risk permissions MUST include negative test cases.
 * 
 * This file contains tests that verify:
 * 1. Unauthorized users CANNOT access high-risk operations
 * 2. Privilege escalation is prevented
 * 3. Self-service attacks are blocked
 * 4. Fail-closed behavior is enforced
 * 
 * Run: node tests/security/negative-permission-tests.js
 * 
 * Updated: 2025-12-24 - Aligned with iam.yaml (2 roles: admin, staff)
 */

import { 
  PERMISSIONS, 
  PERMISSION_CODES,
  getPermissionsByRisk,
  isHighRiskPermission 
} from '../../backend/security/permissions.js';

import { 
  ROLES, 
  ROLE_PERMISSIONS,
  roleHasPermission 
} from '../../backend/security/roles.js';

import {
  checkPermission,
  isAdmin,
  ENFORCEMENT_CONFIG
} from '../../backend/security/enforcement.js';

// ═══════════════════════════════════════════════════════════════════════════════
// TEST FRAMEWORK
// ═══════════════════════════════════════════════════════════════════════════════

const tests = [];
let passed = 0;
let failed = 0;

function describe(name, fn) {
  console.log(`\n📋 ${name}`);
  fn();
}

function it(name, fn) {
  tests.push({ name, fn });
}

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error(`Expected ${expected}, got ${actual}`);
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
      if (!actual.includes(item)) {
        throw new Error(`Expected ${JSON.stringify(actual)} to contain ${item}`);
      }
    },
    toBeGreaterThan(expected) {
      if (!(actual > expected)) {
        throw new Error(`Expected ${actual} to be greater than ${expected}`);
      }
    },
    not: {
      toBe(expected) {
        if (actual === expected) {
          throw new Error(`Expected ${actual} NOT to be ${expected}`);
        }
      },
      toContain(item) {
        if (actual.includes(item)) {
          throw new Error(`Expected ${JSON.stringify(actual)} NOT to contain ${item}`);
        }
      }
    }
  };
}

async function runTests() {
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('       NEGATIVE TEST CASES - HIGH-RISK PERMISSIONS');
  console.log('       Aligned with config/iam.yaml (2 roles: admin, staff)');
  console.log('═══════════════════════════════════════════════════════════════');
  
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
  
  console.log('\n───────────────────────────────────────────────────────────────');
  console.log(`Results: ${passed} passed, ${failed} failed, ${tests.length} total`);
  console.log('═══════════════════════════════════════════════════════════════\n');
  
  return { passed, failed, total: tests.length };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK USERS FOR TESTING (matching iam.yaml)
// ═══════════════════════════════════════════════════════════════════════════════

const mockUsers = {
  admin: { id: 1, username: 'admin', role: 'admin', status: 'active' },
  staff: { id: 2, username: 'staff1', role: 'staff', status: 'active' },
  inactiveAdmin: { id: 3, username: 'inactive_admin', role: 'admin', status: 'inactive' },
  unknownRole: { id: 4, username: 'unknown', role: 'hacker', status: 'active' },
  nullUser: null,
  undefinedUser: undefined
};

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: CRITICAL RISK PERMISSIONS
// (admin.system.configure, user.account.delete, user.role.assign, 
//  user.role.revoke, user.auth.lock)
// ═══════════════════════════════════════════════════════════════════════════════

describe('CRITICAL RISK: admin.system.configure', () => {
  it('Staff MUST NOT configure system settings', () => {
    expect(roleHasPermission('staff', 'admin.system.configure')).toBeFalsy();
  });
  
  it('Only admin can configure system settings', () => {
    expect(roleHasPermission('admin', 'admin.system.configure')).toBeTruthy();
  });
  
  it('Unknown roles MUST NOT configure system', () => {
    expect(roleHasPermission('hacker', 'admin.system.configure')).toBeFalsy();
    expect(roleHasPermission('superuser', 'admin.system.configure')).toBeFalsy();
    expect(roleHasPermission('', 'admin.system.configure')).toBeFalsy();
  });
});

describe('CRITICAL RISK: user.account.delete', () => {
  it('Staff MUST NOT delete users', () => {
    expect(roleHasPermission('staff', 'user.account.delete')).toBeFalsy();
  });
  
  it('Only admin can delete users', () => {
    expect(roleHasPermission('admin', 'user.account.delete')).toBeTruthy();
  });
});

describe('CRITICAL RISK: user.role.assign', () => {
  it('Staff MUST NOT assign roles (privilege escalation prevention)', () => {
    expect(roleHasPermission('staff', 'user.role.assign')).toBeFalsy();
  });
  
  it('Only admin can assign roles', () => {
    expect(roleHasPermission('admin', 'user.role.assign')).toBeTruthy();
  });
});

describe('CRITICAL RISK: user.role.revoke', () => {
  it('Staff MUST NOT revoke roles', () => {
    expect(roleHasPermission('staff', 'user.role.revoke')).toBeFalsy();
  });
  
  it('Only admin can revoke roles', () => {
    expect(roleHasPermission('admin', 'user.role.revoke')).toBeTruthy();
  });
});

describe('CRITICAL RISK: user.auth.lock', () => {
  it('Staff MUST NOT lock user accounts', () => {
    expect(roleHasPermission('staff', 'user.auth.lock')).toBeFalsy();
  });
  
  it('Only admin can lock accounts', () => {
    expect(roleHasPermission('admin', 'user.auth.lock')).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: HIGH RISK PERMISSIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('HIGH RISK: user.account.create', () => {
  it('Staff MUST NOT create users', () => {
    expect(roleHasPermission('staff', 'user.account.create')).toBeFalsy();
  });
  
  it('Only admin can create users', () => {
    expect(roleHasPermission('admin', 'user.account.create')).toBeTruthy();
  });
});

describe('HIGH RISK: user.account.update (others)', () => {
  it('Staff MUST NOT update other users accounts', () => {
    expect(roleHasPermission('staff', 'user.account.update')).toBeFalsy();
  });
  
  it('Staff CAN update own account', () => {
    expect(roleHasPermission('staff', 'user.account.update_self')).toBeTruthy();
  });
  
  it('Admin can update any account', () => {
    expect(roleHasPermission('admin', 'user.account.update')).toBeTruthy();
  });
});

describe('HIGH RISK: user.password.reset (others)', () => {
  it('Staff MUST NOT reset other users passwords', () => {
    expect(roleHasPermission('staff', 'user.password.reset')).toBeFalsy();
  });
  
  it('Staff CAN change own password', () => {
    expect(roleHasPermission('staff', 'user.password.change_self')).toBeTruthy();
  });
  
  it('Only admin can reset other users passwords', () => {
    expect(roleHasPermission('admin', 'user.password.reset')).toBeTruthy();
  });
});

describe('HIGH RISK: loan.application.approve', () => {
  it('Staff MUST NOT approve loans', () => {
    expect(roleHasPermission('staff', 'loan.application.approve')).toBeFalsy();
  });
  
  it('Only admin can approve loans', () => {
    expect(roleHasPermission('admin', 'loan.application.approve')).toBeTruthy();
  });
});

describe('HIGH RISK: loan.application.reject', () => {
  it('Staff MUST NOT reject loans', () => {
    expect(roleHasPermission('staff', 'loan.application.reject')).toBeFalsy();
  });
  
  it('Only admin can reject loans', () => {
    expect(roleHasPermission('admin', 'loan.application.reject')).toBeTruthy();
  });
});

describe('HIGH RISK: loan.foreclosure operations', () => {
  it('Staff MUST NOT initiate foreclosure', () => {
    expect(roleHasPermission('staff', 'loan.foreclosure.initiate')).toBeFalsy();
  });
  
  it('Staff MUST NOT complete foreclosure', () => {
    expect(roleHasPermission('staff', 'loan.foreclosure.complete')).toBeFalsy();
  });
  
  it('Only admin can initiate foreclosure', () => {
    expect(roleHasPermission('admin', 'loan.foreclosure.initiate')).toBeTruthy();
  });
  
  it('Only admin can complete foreclosure', () => {
    expect(roleHasPermission('admin', 'loan.foreclosure.complete')).toBeTruthy();
  });
});

describe('HIGH RISK: collection.payment.void', () => {
  it('Staff MUST NOT void payments', () => {
    expect(roleHasPermission('staff', 'collection.payment.void')).toBeFalsy();
  });
  
  it('Only admin can void payments', () => {
    expect(roleHasPermission('admin', 'collection.payment.void')).toBeTruthy();
  });
});

describe('HIGH RISK: user.account.deactivate', () => {
  it('Staff MUST NOT deactivate users', () => {
    expect(roleHasPermission('staff', 'user.account.deactivate')).toBeFalsy();
  });
  
  it('Only admin can deactivate users', () => {
    expect(roleHasPermission('admin', 'user.account.deactivate')).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: PRIVILEGE ESCALATION PREVENTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('PRIVILEGE ESCALATION PREVENTION', () => {
  it('Staff cannot self-promote via role.assign', () => {
    expect(roleHasPermission('staff', 'user.role.assign')).toBeFalsy();
  });
  
  it('Staff cannot self-promote via role.revoke', () => {
    expect(roleHasPermission('staff', 'user.role.revoke')).toBeFalsy();
  });
  
  it('Staff permissions are a strict subset of admin permissions', () => {
    const adminPerms = new Set(ROLE_PERMISSIONS['admin'] || []);
    const staffPerms = ROLE_PERMISSIONS['staff'] || [];
    
    for (const perm of staffPerms) {
      expect(adminPerms.has(perm)).toBeTruthy();
    }
    
    // Staff should have fewer permissions than admin
    expect(staffPerms.length < adminPerms.size).toBeTruthy();
  });
  
  it('No role can assign permissions it does not have', () => {
    // Staff doesn't have user.role.assign, so can't grant ANY roles
    expect(roleHasPermission('staff', 'user.role.assign')).toBeFalsy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: SELF-SERVICE ATTACK PREVENTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('SELF-SERVICE ATTACK PREVENTION', () => {
  it('Staff can change own password with user.password.change_self', () => {
    expect(roleHasPermission('staff', 'user.password.change_self')).toBeTruthy();
  });
  
  it('Staff can view own account with user.account.read_self', () => {
    expect(roleHasPermission('staff', 'user.account.read_self')).toBeTruthy();
  });
  
  it('Staff cannot view other users with only user.account.read_self', () => {
    // Staff shouldn't have user.account.read (full list)
    expect(roleHasPermission('staff', 'user.account.read')).toBeFalsy();
  });
  
  it('Staff cannot deactivate their own account or others', () => {
    expect(roleHasPermission('staff', 'user.account.deactivate')).toBeFalsy();
  });
  
  it('Staff cannot delete their own account or others', () => {
    expect(roleHasPermission('staff', 'user.account.delete')).toBeFalsy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: NULL/INVALID INPUT HANDLING
// ═══════════════════════════════════════════════════════════════════════════════

describe('NULL/INVALID INPUT HANDLING (Fail-Closed)', () => {
  it('roleHasPermission returns false for null role', () => {
    expect(roleHasPermission(null, 'borrower.profile.create')).toBeFalsy();
  });
  
  it('roleHasPermission returns false for undefined role', () => {
    expect(roleHasPermission(undefined, 'borrower.profile.create')).toBeFalsy();
  });
  
  it('roleHasPermission returns false for empty string role', () => {
    expect(roleHasPermission('', 'borrower.profile.create')).toBeFalsy();
  });
  
  it('roleHasPermission returns false for unknown role', () => {
    expect(roleHasPermission('hacker', 'borrower.profile.create')).toBeFalsy();
    expect(roleHasPermission('root', 'borrower.profile.create')).toBeFalsy();
    expect(roleHasPermission('superuser', 'borrower.profile.create')).toBeFalsy();
  });
  
  it('roleHasPermission returns false for invalid permission', () => {
    expect(roleHasPermission('admin', 'invalid.permission.code')).toBeFalsy();
    expect(roleHasPermission('admin', '')).toBeFalsy();
    expect(roleHasPermission('admin', null)).toBeFalsy();
  });
  
  it('isAdmin returns false for null req', () => {
    expect(isAdmin(null)).toBeFalsy();
  });
  
  it('isAdmin returns false for req without user', () => {
    expect(isAdmin({})).toBeFalsy();
  });
  
  it('isAdmin returns false for user without role', () => {
    expect(isAdmin({ user: {} })).toBeFalsy();
    expect(isAdmin({ user: { id: 1 } })).toBeFalsy();
  });
  
  it('isAdmin returns true only for admin role', () => {
    expect(isAdmin({ user: { role: 'admin' } })).toBeTruthy();
    expect(isAdmin({ user: { role: 'staff' } })).toBeFalsy();
    expect(isAdmin({ user: { role: 'Admin' } })).toBeFalsy(); // case sensitive
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: AUDIT LOG RESTRICTIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('AUDIT LOG RESTRICTIONS', () => {
  it('Staff MUST NOT view full audit logs', () => {
    expect(roleHasPermission('staff', 'audit.log.view')).toBeFalsy();
  });
  
  it('Staff MUST NOT export audit logs', () => {
    expect(roleHasPermission('staff', 'audit.log.export')).toBeFalsy();
  });
  
  it('Staff CAN view activity only', () => {
    expect(roleHasPermission('staff', 'audit.activity.view')).toBeTruthy();
  });
  
  it('Admin CAN view and export audit logs', () => {
    expect(roleHasPermission('admin', 'audit.log.view')).toBeTruthy();
    expect(roleHasPermission('admin', 'audit.log.export')).toBeTruthy();
    expect(roleHasPermission('admin', 'audit.stats.view')).toBeTruthy();
    expect(roleHasPermission('admin', 'audit.activity.view')).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: DATA EXPORT RESTRICTIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('DATA EXPORT RESTRICTIONS', () => {
  it('Staff MUST NOT export data to CSV', () => {
    expect(roleHasPermission('staff', 'report.export.csv')).toBeFalsy();
  });
  
  it('Staff MUST NOT export data to PDF', () => {
    expect(roleHasPermission('staff', 'report.export.pdf')).toBeFalsy();
  });
  
  it('Staff CAN view reports', () => {
    expect(roleHasPermission('staff', 'report.dashboard.view')).toBeTruthy();
    expect(roleHasPermission('staff', 'report.borrower.view')).toBeTruthy();
    expect(roleHasPermission('staff', 'report.loan.view')).toBeTruthy();
    expect(roleHasPermission('staff', 'report.collection.view')).toBeTruthy();
  });
  
  it('Admin CAN export reports', () => {
    expect(roleHasPermission('admin', 'report.export.csv')).toBeTruthy();
    expect(roleHasPermission('admin', 'report.export.pdf')).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: CONFIGURATION CHANGE RESTRICTIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('CONFIGURATION CHANGE RESTRICTIONS', () => {
  it('Staff MUST NOT create loan types', () => {
    expect(roleHasPermission('staff', 'config.loantype.create')).toBeFalsy();
  });
  
  it('Staff MUST NOT update loan types', () => {
    expect(roleHasPermission('staff', 'config.loantype.update')).toBeFalsy();
  });
  
  it('Staff MUST NOT delete loan types', () => {
    expect(roleHasPermission('staff', 'config.loantype.delete')).toBeFalsy();
  });
  
  it('Staff MUST NOT create repayment methods', () => {
    expect(roleHasPermission('staff', 'config.repaymentmethod.create')).toBeFalsy();
  });
  
  it('Staff MUST NOT delete repayment methods (API disabled - soft-delete only)', () => {
    expect(roleHasPermission('staff', 'config.repaymentmethod.delete')).toBeFalsy();
  });
  
  it('Staff CAN read loan types (reference data)', () => {
    expect(roleHasPermission('staff', 'config.loantype.read')).toBeTruthy();
  });
  
  it('Staff CAN read repayment methods (reference data)', () => {
    expect(roleHasPermission('staff', 'config.repaymentmethod.read')).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: HIGH-RISK PERMISSION METADATA
// ═══════════════════════════════════════════════════════════════════════════════

describe('HIGH-RISK PERMISSION METADATA', () => {
  it('Critical permissions are flagged correctly', () => {
    const criticalPerms = getPermissionsByRisk('critical');
    expect(criticalPerms.length).toBeGreaterThan(0);
    
    // These should be critical based on iam.yaml
    const expectedCritical = [
      'admin.system.configure',
      'user.account.delete',
      'user.role.assign',
      'user.role.revoke',
      'collection.payment.void'  // void is critical, not lock
    ];
    
    for (const code of expectedCritical) {
      const perm = PERMISSIONS[code];
      expect(perm?.riskLevel).toBe('critical');
    }
  });
  
  it('High-risk permissions are flagged correctly', () => {
    const highPerms = getPermissionsByRisk('high');
    expect(highPerms.length).toBeGreaterThan(0);
    
    // These should be high based on iam.yaml
    const expectedHigh = [
      'user.account.create',
      'user.account.update',
      'user.account.deactivate',
      'user.password.reset',
      'user.auth.lock',      // lock is high, not critical
      'loan.application.approve'
    ];
    
    for (const code of expectedHigh) {
      const perm = PERMISSIONS[code];
      expect(perm?.riskLevel).toBe('high');
    }
  });
  
  it('Delete operations are marked as high or critical risk', () => {
    const deletePerms = PERMISSION_CODES.filter(p => p.includes('delete'));
    for (const perm of deletePerms) {
      const risk = PERMISSIONS[perm].riskLevel;
      expect(['high', 'critical'].includes(risk)).toBeTruthy();
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: CASE SENSITIVITY
// ═══════════════════════════════════════════════════════════════════════════════

describe('CASE SENSITIVITY', () => {
  it('Permission codes are case-sensitive', () => {
    expect(roleHasPermission('staff', 'USER.ACCOUNT.READ_SELF')).toBeFalsy();
    expect(roleHasPermission('staff', 'User.Account.Read_Self')).toBeFalsy();
    expect(roleHasPermission('staff', 'user.account.read_self')).toBeTruthy();
  });
  
  it('Role names are case-insensitive (for usability)', () => {
    // The implementation normalizes role names to lowercase for usability
    // This prevents accidental denials due to case mismatches
    expect(roleHasPermission('ADMIN', 'user.account.read')).toBeTruthy();
    expect(roleHasPermission('Admin', 'user.account.read')).toBeTruthy();
    expect(roleHasPermission('admin', 'user.account.read')).toBeTruthy();
    expect(roleHasPermission('STAFF', 'borrower.profile.read')).toBeTruthy();
    expect(roleHasPermission('Staff', 'borrower.profile.read')).toBeTruthy();
    expect(roleHasPermission('staff', 'borrower.profile.read')).toBeTruthy();
  });
  
  it('Unknown roles fail even with case variations', () => {
    expect(roleHasPermission('HACKER', 'user.account.read')).toBeFalsy();
    expect(roleHasPermission('Hacker', 'user.account.read')).toBeFalsy();
    expect(roleHasPermission('hacker', 'user.account.read')).toBeFalsy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: DEFAULT ENFORCEMENT POLICY
// ═══════════════════════════════════════════════════════════════════════════════

describe('DEFAULT ENFORCEMENT POLICY', () => {
  it('Default action is DENY (fail-closed)', () => {
    expect(ENFORCEMENT_CONFIG.defaultAction).toBe('deny');
  });
  
  it('Public endpoints are minimal', () => {
    const publicEndpoints = ENFORCEMENT_CONFIG.publicEndpoints || [];
    expect(publicEndpoints.length).toBe(2); // Only login and health
    expect(publicEndpoints).toContain('POST /api/auth/login');
    expect(publicEndpoints).toContain('GET /api/health');
  });
  
  it('Denial logging is enabled', () => {
    expect(ENFORCEMENT_CONFIG.logDenials).toBe(true);
  });
  
  it('High-risk logging is enabled', () => {
    expect(ENFORCEMENT_CONFIG.logHighRisk).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: PROTECTION RULES
// ═══════════════════════════════════════════════════════════════════════════════

describe('PROTECTION RULES', () => {
  it('Last admin protection is enabled', () => {
    expect(ENFORCEMENT_CONFIG.protections?.lastAdminProtection).toBe(true);
  });
  
  it('Self-demotion protection is enabled', () => {
    expect(ENFORCEMENT_CONFIG.protections?.selfDemotionProtection).toBe(true);
  });
  
  it('Self-deletion protection is enabled', () => {
    expect(ENFORCEMENT_CONFIG.protections?.selfDeletionProtection).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// RUN ALL TESTS
// ═══════════════════════════════════════════════════════════════════════════════

runTests()
  .then(results => {
    process.exit(results.failed > 0 ? 1 : 0);
  })
  .catch(error => {
    console.error('Test runner failed:', error);
    process.exit(1);
  });
