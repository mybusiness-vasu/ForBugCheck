/**
 * Unit tests for Audit Trail Utility
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert';

// Import the functions we want to test (non-database functions)
import {
  AuditActions,
  EntityTypes,
  calculateChanges,
  extractRequestContext,
  extractUserInfo
} from '../../../backend/utils/audit.js';

describe('Audit Utility - Constants', () => {
  it('should have all required audit actions', () => {
    assert.strictEqual(AuditActions.CREATE, 'CREATE');
    assert.strictEqual(AuditActions.UPDATE, 'UPDATE');
    assert.strictEqual(AuditActions.DELETE, 'DELETE');
    assert.strictEqual(AuditActions.VIEW, 'VIEW');
    assert.strictEqual(AuditActions.LOGIN, 'LOGIN');
    assert.strictEqual(AuditActions.LOGOUT, 'LOGOUT');
    assert.strictEqual(AuditActions.EXPORT, 'EXPORT');
    assert.strictEqual(AuditActions.PRINT, 'PRINT');
  });

  it('should have all required entity types', () => {
    assert.strictEqual(EntityTypes.BORROWER, 'borrower');
    assert.strictEqual(EntityTypes.LOAN, 'loan');
    assert.strictEqual(EntityTypes.COLLECTION, 'collection');
    assert.strictEqual(EntityTypes.STAFF, 'staff');
    assert.strictEqual(EntityTypes.LOAN_TYPE, 'loan_type');
    assert.strictEqual(EntityTypes.REPAYMENT_METHOD, 'repayment_method');
    assert.strictEqual(EntityTypes.REPORT, 'report');
    assert.strictEqual(EntityTypes.SYSTEM, 'system');
  });
});

describe('Audit Utility - calculateChanges', () => {
  it('should return null when oldValues is null', () => {
    const result = calculateChanges(null, { name: 'test' });
    assert.strictEqual(result, null);
  });

  it('should return null when newValues is null', () => {
    const result = calculateChanges({ name: 'test' }, null);
    assert.strictEqual(result, null);
  });

  it('should return null when no changes', () => {
    const oldValues = { name: 'John', age: 30 };
    const newValues = { name: 'John', age: 30 };
    const result = calculateChanges(oldValues, newValues);
    assert.strictEqual(result, null);
  });

  it('should detect simple string changes', () => {
    const oldValues = { name: 'John' };
    const newValues = { name: 'Jane' };
    const result = calculateChanges(oldValues, newValues);
    
    assert.deepStrictEqual(result, {
      name: { old: 'John', new: 'Jane' }
    });
  });

  it('should detect number changes', () => {
    const oldValues = { amount: 1000 };
    const newValues = { amount: 2000 };
    const result = calculateChanges(oldValues, newValues);
    
    assert.deepStrictEqual(result, {
      amount: { old: 1000, new: 2000 }
    });
  });

  it('should detect multiple changes', () => {
    const oldValues = { name: 'John', amount: 1000, status: 'active' };
    const newValues = { name: 'Jane', amount: 2000, status: 'active' };
    const result = calculateChanges(oldValues, newValues);
    
    assert.deepStrictEqual(result, {
      name: { old: 'John', new: 'Jane' },
      amount: { old: 1000, new: 2000 }
    });
  });

  it('should detect added fields', () => {
    const oldValues = { name: 'John' };
    const newValues = { name: 'John', phone: '1234567890' };
    const result = calculateChanges(oldValues, newValues);
    
    assert.deepStrictEqual(result, {
      phone: { old: null, new: '1234567890' }
    });
  });

  it('should detect removed fields (set to null)', () => {
    const oldValues = { name: 'John', phone: '1234567890' };
    const newValues = { name: 'John', phone: null };
    const result = calculateChanges(oldValues, newValues);
    
    assert.deepStrictEqual(result, {
      phone: { old: '1234567890', new: null }
    });
  });

  it('should skip internal fields (id, created_at, updated_at)', () => {
    const oldValues = { id: 1, name: 'John', created_at: '2024-01-01', updated_at: '2024-01-01' };
    const newValues = { id: 1, name: 'Jane', created_at: '2024-01-01', updated_at: '2024-01-02' };
    const result = calculateChanges(oldValues, newValues);
    
    assert.deepStrictEqual(result, {
      name: { old: 'John', new: 'Jane' }
    });
  });

  it('should handle boolean changes', () => {
    const oldValues = { is_active: true };
    const newValues = { is_active: false };
    const result = calculateChanges(oldValues, newValues);
    
    assert.deepStrictEqual(result, {
      is_active: { old: true, new: false }
    });
  });

  it('should handle null to value changes', () => {
    const oldValues = { phone: null };
    const newValues = { phone: '1234567890' };
    const result = calculateChanges(oldValues, newValues);
    
    assert.deepStrictEqual(result, {
      phone: { old: null, new: '1234567890' }
    });
  });
});

describe('Audit Utility - extractRequestContext', () => {
  it('should extract IP from req.ip', () => {
    const req = {
      ip: '192.168.1.1',
      headers: { 'user-agent': 'TestBrowser' },
      method: 'POST',
      originalUrl: '/api/borrowers'
    };
    
    const result = extractRequestContext(req);
    
    assert.strictEqual(result.ip_address, '192.168.1.1');
    assert.strictEqual(result.user_agent, 'TestBrowser');
    assert.strictEqual(result.request_method, 'POST');
    assert.strictEqual(result.request_path, '/api/borrowers');
  });

  it('should extract IP from x-forwarded-for header', () => {
    const req = {
      headers: { 
        'user-agent': 'TestBrowser',
        'x-forwarded-for': '10.0.0.1, 192.168.1.1'
      },
      method: 'GET',
      originalUrl: '/api/loans'
    };
    
    const result = extractRequestContext(req);
    
    assert.strictEqual(result.ip_address, '10.0.0.1');
  });

  it('should handle missing fields gracefully', () => {
    const req = {
      headers: {}
    };
    
    const result = extractRequestContext(req);
    
    assert.strictEqual(result.ip_address, null);
    assert.strictEqual(result.user_agent, null);
    assert.strictEqual(result.request_method, null);
    assert.strictEqual(result.request_path, null);
  });

  it('should fallback to req.path if originalUrl not available', () => {
    const req = {
      headers: {},
      path: '/api/test'
    };
    
    const result = extractRequestContext(req);
    
    assert.strictEqual(result.request_path, '/api/test');
  });
});

describe('Audit Utility - extractUserInfo', () => {
  it('should extract user info from req.user', () => {
    const req = {
      user: { id: 1, name: 'John Doe' },
      headers: {}
    };
    
    const result = extractUserInfo(req);
    
    assert.strictEqual(result.user_id, 1);
    assert.strictEqual(result.user_name, 'John Doe');
  });

  it('should use username if name not available', () => {
    const req = {
      user: { id: 1, username: 'johnd' },
      headers: {}
    };
    
    const result = extractUserInfo(req);
    
    assert.strictEqual(result.user_id, 1);
    assert.strictEqual(result.user_name, 'johnd');
  });

  it('should fallback to headers if req.user not available', () => {
    const req = {
      headers: {
        'x-user-id': '5',
        'x-user-name': 'Admin User'
      }
    };
    
    const result = extractUserInfo(req);
    
    assert.strictEqual(result.user_id, 5);
    assert.strictEqual(result.user_name, 'Admin User');
  });

  it('should return nulls if no user info available', () => {
    const req = {
      headers: {}
    };
    
    const result = extractUserInfo(req);
    
    assert.strictEqual(result.user_id, null);
    assert.strictEqual(result.user_name, null);
  });
});

// Run tests
console.log('Running Audit Utility Unit Tests...\n');
