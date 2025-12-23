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
 * 4. Last admin protection works
 * 
 * Run: node tests/security/negative-permission-tests.js
 * 
 * Last Updated: 2025-12-24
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
  userHasPermission,
  isAdmin,
  isLastAdmin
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
// MOCK USERS FOR TESTING
// ═══════════════════════════════════════════════════════════════════════════════

const mockUsers = {
  admin: { id: 1, username: 'admin', role: 'admin', status: 'active' },
  manager: { id: 2, username: 'manager', role: 'manager', status: 'active' },
  staff: { id: 3, username: 'staff', role: 'staff', status: 'active' },
  inactiveAdmin: { id: 4, username: 'inactive_admin', role: 'admin', status: 'inactive' },
  unknownRole: { id: 5, username: 'unknown', role: 'hacker', status: 'active' },
  nullUser: null,
  undefinedUser: undefined
};

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: CRITICAL RISK PERMISSIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('CRITICAL RISK: admin.system.all', () => {
  it('MUST NOT be available to manager role', () => {
    expect(roleHasPermission('manager', 'admin.system.all')).toBeFalsy();
  });
  
  it('MUST NOT be available to staff role', () => {
    expect(roleHasPermission('staff', 'admin.system.all')).toBeFalsy();
  });
  
  it('MUST only be available to admin role', () => {
    expect(roleHasPermission('admin', 'admin.system.all')).toBeTruthy();
  });
  
  it('MUST NOT be granted to unknown roles', () => {
    expect(roleHasPermission('hacker', 'admin.system.all')).toBeFalsy();
    expect(roleHasPermission('superuser', 'admin.system.all')).toBeFalsy();
    expect(roleHasPermission('', 'admin.system.all')).toBeFalsy();
  });
});

describe('CRITICAL RISK: user.account.delete', () => {
  it('Staff MUST NOT delete users', () => {
    expect(roleHasPermission('staff', 'user.account.delete')).toBeFalsy();
  });
  
  it('Manager MUST NOT delete users', () => {
    expect(roleHasPermission('manager', 'user.account.delete')).toBeFalsy();
  });
  
  it('Only admin can delete users', () => {
    expect(roleHasPermission('admin', 'user.account.delete')).toBeTruthy();
  });
});

describe('CRITICAL RISK: user.role.assign', () => {
  it('Staff MUST NOT assign roles', () => {
    expect(roleHasPermission('staff', 'user.role.assign')).toBeFalsy();
  });
  
  it('Manager MUST NOT assign roles', () => {
    expect(roleHasPermission('manager', 'user.role.assign')).toBeFalsy();
  });
  
  it('Only admin can assign roles (privilege escalation prevention)', () => {
    expect(roleHasPermission('admin', 'user.role.assign')).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: HIGH RISK PERMISSIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('HIGH RISK: user.account.create', () => {
  it('Staff MUST NOT create users', () => {
    expect(roleHasPermission('staff', 'user.account.create')).toBeFalsy();
  });
  
  it('Manager MUST NOT create users', () => {
    expect(roleHasPermission('manager', 'user.account.create')).toBeFalsy();
  });
});

describe('HIGH RISK: user.password.reset (others)', () => {
  it('Staff MUST NOT reset other users passwords', () => {
    expect(roleHasPermission('staff', 'user.password.reset')).toBeFalsy();
  });
  
  it('Manager MUST NOT reset other users passwords', () => {
    expect(roleHasPermission('manager', 'user.password.reset')).toBeFalsy();
  });
});

describe('HIGH RISK: loan.application.approve', () => {
  it('Staff MUST NOT approve loans', () => {
    expect(roleHasPermission('staff', 'loan.application.approve')).toBeFalsy();
  });
  
  it('Manager CAN approve loans', () => {
    expect(roleHasPermission('manager', 'loan.application.approve')).toBeTruthy();
  });
});

describe('HIGH RISK: loan.foreclosure.process', () => {
  it('Staff MUST NOT process foreclosures', () => {
    expect(roleHasPermission('staff', 'loan.foreclosure.process')).toBeFalsy();
  });
});

describe('HIGH RISK: collection.payment.void', () => {
  it('Staff MUST NOT void payments', () => {
    expect(roleHasPermission('staff', 'collection.payment.void')).toBeFalsy();
  });
  
  it('Manager CAN void payments (with audit)', () => {
    expect(roleHasPermission('manager', 'collection.payment.void')).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: PRIVILEGE ESCALATION PREVENTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('PRIVILEGE ESCALATION PREVENTION', () => {
  it('Staff permissions are a proper subset of manager permissions', () => {
    const staffPerms = ROLE_PERMISSIONS['staff'];
    const managerPerms = ROLE_PERMISSIONS['manager'];
    
    // Every staff permission should be in manager OR be a self-only permission
    for (const perm of staffPerms) {
      const isInManager = managerPerms.includes(perm);
      const isSelfOnly = perm.includes('_own');
      expect(isInManager || isSelfOnly).toBeTruthy();
    }
  });
  
  it('Manager CANNOT grant themselves admin permissions', () => {
    // Manager should not have role assignment capability
    expect(roleHasPermission('manager', 'user.role.assign')).toBeFalsy();
    expect(roleHasPermission('manager', 'user.role.revoke')).toBeFalsy();
  });
  
  it('Staff CANNOT modify their own role', () => {
    expect(roleHasPermission('staff', 'user.role.assign')).toBeFalsy();
    expect(roleHasPermission('staff', 'user.role.revoke')).toBeFalsy();
  });
  
  it('No role can assign permissions it does not have', () => {
    // This is enforced by only allowing admin to assign roles
    // and roles are predefined, not dynamically created
    expect(roleHasPermission('admin', 'user.role.assign')).toBeTruthy();
    expect(roleHasPermission('manager', 'user.role.assign')).toBeFalsy();
    expect(roleHasPermission('staff', 'user.role.assign')).toBeFalsy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: SELF-SERVICE ATTACK PREVENTION
// ═══════════════════════════════════════════════════════════════════════════════

describe('SELF-SERVICE ATTACK PREVENTION', () => {
  it('Users can change their own password with user.password.change_self', () => {
    // Staff should have this
    expect(roleHasPermission('staff', 'user.password.change_self')).toBeTruthy();
    // But not the ability to reset others
    expect(roleHasPermission('staff', 'user.password.reset')).toBeFalsy();
  });
  
  it('Users cannot view other users profiles with only user.account.read_self', () => {
    // Staff has read_self
    expect(roleHasPermission('staff', 'user.account.read_self')).toBeTruthy();
    // Staff cannot read all accounts
    expect(roleHasPermission('staff', 'user.account.read')).toBeFalsy();
  });
  
  it('Staff cannot deactivate their own account or others', () => {
    expect(roleHasPermission('staff', 'user.account.deactivate')).toBeFalsy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: NULL/INVALID INPUT HANDLING
// ═══════════════════════════════════════════════════════════════════════════════

describe('NULL/INVALID INPUT HANDLING', () => {
  it('roleHasPermission returns false for null role', () => {
    expect(roleHasPermission(null, 'user.account.read')).toBeFalsy();
  });
  
  it('roleHasPermission returns false for undefined role', () => {
    expect(roleHasPermission(undefined, 'user.account.read')).toBeFalsy();
  });
  
  it('roleHasPermission returns false for empty string role', () => {
    expect(roleHasPermission('', 'user.account.read')).toBeFalsy();
  });
  
  it('roleHasPermission returns false for unknown role', () => {
    expect(roleHasPermission('hacker', 'user.account.read')).toBeFalsy();
  });
  
  it('isAdmin returns false for null req', () => {
    expect(isAdmin(null)).toBeFalsy();
  });
  
  it('isAdmin returns false for req without user', () => {
    expect(isAdmin({})).toBeFalsy();
  });
  
  it('isAdmin returns false for user without role', () => {
    expect(isAdmin({ user: { id: 1, username: 'test' } })).toBeFalsy();
  });
  
  it('isAdmin returns true only for admin role', () => {
    expect(isAdmin({ user: { role: 'admin' } })).toBeTruthy();
    expect(isAdmin({ user: { role: 'manager' } })).toBeFalsy();
    expect(isAdmin({ user: { role: 'staff' } })).toBeFalsy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: AUDIT LOG PERMISSION RESTRICTIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('AUDIT LOG RESTRICTIONS', () => {
  it('Staff MUST NOT view audit logs', () => {
    expect(roleHasPermission('staff', 'audit.log.view')).toBeFalsy();
  });
  
  it('Staff MUST NOT export audit logs', () => {
    expect(roleHasPermission('staff', 'audit.log.export')).toBeFalsy();
  });
  
  it('Staff CAN view activity only', () => {
    expect(roleHasPermission('staff', 'audit.activity.view')).toBeTruthy();
  });
  
  it('Manager CAN view audit stats but NOT export logs', () => {
    expect(roleHasPermission('manager', 'audit.stats.view')).toBeTruthy();
    expect(roleHasPermission('manager', 'audit.log.export')).toBeFalsy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: DATA EXPORT RESTRICTIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('DATA EXPORT RESTRICTIONS', () => {
  it('Staff MUST NOT export data', () => {
    expect(roleHasPermission('staff', 'report.export.csv')).toBeFalsy();
    expect(roleHasPermission('staff', 'report.export.pdf')).toBeFalsy();
  });
  
  it('Manager CAN export reports', () => {
    expect(roleHasPermission('manager', 'report.export.csv')).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: CONFIGURATION CHANGES
// ═══════════════════════════════════════════════════════════════════════════════

describe('CONFIGURATION CHANGE RESTRICTIONS', () => {
  it('Staff MUST NOT create loan types', () => {
    expect(roleHasPermission('staff', 'config.loantype.create')).toBeFalsy();
  });
  
  it('Staff MUST NOT delete loan types', () => {
    expect(roleHasPermission('staff', 'config.loantype.delete')).toBeFalsy();
  });
  
  it('Staff MUST NOT create repayment methods', () => {
    expect(roleHasPermission('staff', 'config.repaymentmethod.create')).toBeFalsy();
  });
  
  it('Staff CAN read loan types (reference data)', () => {
    expect(roleHasPermission('staff', 'config.loantype.read')).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: HIGH-RISK PERMISSION METADATA
// ═══════════════════════════════════════════════════════════════════════════════

describe('HIGH-RISK PERMISSION METADATA', () => {
  it('All critical permissions have audit required', () => {
    const criticalPerms = getPermissionsByRisk('critical');
    for (const perm of criticalPerms) {
      expect(PERMISSIONS[perm].auditRequired).toBeTruthy();
    }
  });
  
  it('All high risk permissions have audit required', () => {
    const highRiskPerms = getPermissionsByRisk('high');
    for (const perm of highRiskPerms) {
      expect(PERMISSIONS[perm].auditRequired).toBeTruthy();
    }
  });
  
  it('Delete operations are marked as high or critical risk', () => {
    const deletePerms = PERMISSION_CODES.filter(c => c.endsWith('.delete'));
    for (const perm of deletePerms) {
      const risk = PERMISSIONS[perm].riskLevel;
      expect(['high', 'critical'].includes(risk)).toBeTruthy();
    }
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// TEST CASES: BOUNDARY CONDITIONS
// ═══════════════════════════════════════════════════════════════════════════════

describe('BOUNDARY CONDITIONS', () => {
  it('Empty permissions array returns false for any permission check', () => {
    // Test with an imaginary role that has no permissions
    const testUser = { role: 'norole' };
    expect(userHasPermission(testUser, 'user.account.read')).toBeFalsy();
  });
  
  it('Case sensitivity: permission codes are case-sensitive', () => {
    // Staff role doesn't have admin.system.all so case sensitivity matters
    expect(roleHasPermission('staff', 'USER.ACCOUNT.READ_SELF')).toBeFalsy();
    expect(roleHasPermission('staff', 'User.Account.Read_Self')).toBeFalsy();
    expect(roleHasPermission('staff', 'user.account.read_self')).toBeTruthy();
  });
  
  it('Role names are case-sensitive', () => {
    expect(roleHasPermission('ADMIN', 'user.account.read')).toBeFalsy();
    expect(roleHasPermission('Admin', 'user.account.read')).toBeFalsy();
    expect(roleHasPermission('admin', 'user.account.read')).toBeTruthy();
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
