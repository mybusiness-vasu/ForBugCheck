# 🧪 Testing Guide

## Overview

This guide explains how to run security tests and write new test cases for the permission system.

---

## Test Structure

```
tests/
├── security/
│   └── negative-permission-tests.js   # 50 negative security tests
├── unit/
│   └── (unit tests)
├── integration/
│   └── (integration tests)
└── e2e/
    └── complete-workflows.test.js
```

---

## Running Security Tests

### All Security Tests

```powershell
# From project root
node tests/security/negative-permission-tests.js
```

### Expected Output

```
🛡️ NEGATIVE PERMISSION SECURITY TESTS
══════════════════════════════════════════════════════════

📋 Test Suite: Permission Registry Integrity
  ✓ Invalid permission code is rejected
  ✓ Empty permission code is rejected
  ✓ Null permission code is rejected
  ✓ SQL injection in permission code is rejected
  ✓ Script injection in permission code is rejected
  ...

📋 Test Suite: Privilege Escalation Prevention
  ✓ Staff cannot assign roles
  ✓ Manager cannot assign roles
  ✓ Staff cannot create users
  ✓ Manager cannot create users
  ✓ Staff cannot delete users
  ...

📋 Test Suite: Self-Service Attack Prevention
  ✓ User cannot read other user profiles with read_self
  ✓ User cannot update other profiles with update_self
  ✓ User cannot change other passwords with change_self
  ...

══════════════════════════════════════════════════════════
📊 FINAL RESULTS
══════════════════════════════════════════════════════════
Total Tests: 50
Passed: 50 ✓
Failed: 0 ✗
Success Rate: 100%
══════════════════════════════════════════════════════════
```

---

## Test Categories

### 1. Permission Registry Integrity (10 tests)

Tests that invalid permission codes are properly rejected:

| Test | Description |
|------|-------------|
| Invalid code | Random strings rejected |
| Empty code | Empty string rejected |
| Null code | Null values rejected |
| SQL injection | Malicious SQL rejected |
| Script injection | XSS attempts rejected |
| Path traversal | `../` attempts rejected |
| Numeric code | Numbers rejected |
| Object injection | Object payloads rejected |
| Unicode attack | Unicode strings rejected |
| Prototype pollution | `__proto__` rejected |

### 2. Privilege Escalation Prevention (10 tests)

Tests that lower roles cannot gain higher privileges:

| Test | Description |
|------|-------------|
| Staff can't assign roles | No `user.role.assign` |
| Manager can't assign roles | No `user.role.assign` |
| Staff can't create users | No `user.account.create` |
| Manager can't create users | No `user.account.create` |
| Staff can't delete users | No `user.account.delete` |
| Manager can't delete users | No `user.account.delete` |
| Staff can't reset passwords | No `user.password.reset` |
| Manager can't reset passwords | No `user.password.reset` |
| Staff no admin override | No `admin.system.all` |
| Manager no admin override | No `admin.system.all` |

### 3. Self-Service Attack Prevention (8 tests)

Tests that `*_self` permissions don't allow accessing others:

| Test | Description |
|------|-------------|
| Can't read others with read_self | Own profile only |
| Can't update others with update_self | Own profile only |
| Can't change others' password | Own password only |
| Can't view others' permissions | Own permissions only |
| Read_self != read | Different permissions |
| Update_self != update | Different permissions |
| change_self != reset | Different permissions |
| Self permissions don't escalate | No role changes |

### 4. Null and Undefined Handling (7 tests)

Tests graceful handling of missing data:

| Test | Description |
|------|-------------|
| Null role | Graceful rejection |
| Undefined role | Graceful rejection |
| Null user object | No crash |
| Empty permission array | Works correctly |
| Missing required fields | Proper error |
| Null request object | Graceful handling |
| Undefined permission code | Proper rejection |

### 5. Boundary Conditions (8 tests)

Tests edge cases and boundary values:

| Test | Description |
|------|-------------|
| Very long permission code | Rejected |
| Permissions with spaces | Rejected |
| Mixed case handling | Consistent |
| Special characters | Rejected |
| Permission substring attack | `loan.app` != `loan.application.read` |
| Permission prefix attack | `admin` != `admin.system.all` |
| Domain-only attack | `loan` != valid permission |
| Two-part permission | `loan.application` != valid |

### 6. Risk Level Validation (7 tests)

Tests risk level categorization:

| Test | Description |
|------|-------------|
| Critical count | Exactly 9 permissions |
| High count | Exactly 17 permissions |
| Medium count | Exactly 13 permissions |
| Low count | Exactly 16 permissions |
| Delete operations high+ | All deletes are high or critical |
| Admin override is critical | `admin.system.all` = critical |
| Void payment is critical | Financial impact |

---

## Writing New Tests

### Test Template

```javascript
function testSomething() {
  const testName = 'Description of what is being tested';
  
  try {
    // Arrange
    const input = 'some input';
    
    // Act
    const result = functionUnderTest(input);
    
    // Assert
    if (result !== expectedValue) {
      return { name: testName, passed: false, error: `Expected ${expectedValue}, got ${result}` };
    }
    
    return { name: testName, passed: true };
  } catch (error) {
    return { name: testName, passed: false, error: error.message };
  }
}
```

### Adding a New Test Suite

```javascript
function runNewTestSuite() {
  console.log('\n📋 Test Suite: Your New Suite');
  console.log('─'.repeat(50));
  
  const results = [
    testCase1(),
    testCase2(),
    testCase3(),
  ];
  
  results.forEach(r => {
    console.log(`  ${r.passed ? '✓' : '✗'} ${r.name}${r.error ? ` - ${r.error}` : ''}`);
  });
  
  return results;
}

// Add to main function
const allResults = [
  ...runPermissionRegistryTests(),
  ...runPrivilegeEscalationTests(),
  ...runNewTestSuite(), // Your new suite
];
```

---

## Integration Testing

### Testing Protected Routes

```javascript
import { authenticate, requirePermission, P } from '../backend/security/index.js';

describe('Protected Routes', () => {
  let adminToken, managerToken, staffToken;
  
  beforeAll(async () => {
    adminToken = await getToken('admin');
    managerToken = await getToken('manager');
    staffToken = await getToken('staff');
  });
  
  describe('GET /api/staff', () => {
    it('allows admin', async () => {
      const res = await request(app)
        .get('/api/staff')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
    
    it('allows manager', async () => {
      const res = await request(app)
        .get('/api/staff')
        .set('Authorization', `Bearer ${managerToken}`);
      expect(res.status).toBe(200);
    });
    
    it('denies staff', async () => {
      const res = await request(app)
        .get('/api/staff')
        .set('Authorization', `Bearer ${staffToken}`);
      expect(res.status).toBe(403);
    });
    
    it('requires authentication', async () => {
      const res = await request(app)
        .get('/api/staff');
      expect(res.status).toBe(401);
    });
  });
});
```

### Testing Permission Middleware

```javascript
describe('requirePermission middleware', () => {
  it('allows user with permission', () => {
    const req = { user: { role: 'admin' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    
    requirePermission(P.USER.ACCOUNT.CREATE)(req, res, next);
    
    expect(next).toHaveBeenCalled();
  });
  
  it('denies user without permission', () => {
    const req = { user: { role: 'staff' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    
    requirePermission(P.USER.ACCOUNT.CREATE)(req, res, next);
    
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
```

---

## Frontend Testing

### Testing usePermissions Hook

```jsx
import { renderHook } from '@testing-library/react-hooks';
import { AuthProvider } from '@/contexts/AuthContext';
import { usePermissions } from '@/hooks/usePermissions';

describe('usePermissions', () => {
  const wrapper = ({ children }) => (
    <AuthProvider value={{ user: { role: 'manager' } }}>
      {children}
    </AuthProvider>
  );
  
  it('returns correct permissions for manager', () => {
    const { result } = renderHook(() => usePermissions(), { wrapper });
    
    expect(result.current.can('loan.application.approve')).toBe(true);
    expect(result.current.can('user.account.create')).toBe(false);
  });
  
  it('isAdmin returns false for manager', () => {
    const { result } = renderHook(() => usePermissions(), { wrapper });
    
    expect(result.current.isAdmin).toBe(false);
  });
});
```

### Testing Permission Components

```jsx
import { render, screen } from '@testing-library/react';
import { Can, P } from '@/hooks/usePermissions';

describe('Can component', () => {
  it('renders children when user has permission', () => {
    // Mock the context with admin user
    render(
      <Can permission={P.USER.ACCOUNT.CREATE}>
        <button>Create User</button>
      </Can>
    );
    
    expect(screen.getByText('Create User')).toBeInTheDocument();
  });
  
  it('does not render children when user lacks permission', () => {
    // Mock the context with staff user
    render(
      <Can permission={P.USER.ACCOUNT.CREATE}>
        <button>Create User</button>
      </Can>
    );
    
    expect(screen.queryByText('Create User')).not.toBeInTheDocument();
  });
});
```

---

## Manual Testing Checklist

### 1. Authentication Tests

- [ ] Can login with valid credentials
- [ ] Cannot login with invalid credentials
- [ ] Token expires after timeout
- [ ] Logout invalidates token

### 2. Admin Role Tests

- [ ] Can create new staff
- [ ] Can delete staff (except self/last admin)
- [ ] Can change any user's role
- [ ] Can access all pages
- [ ] Can export audit logs

### 3. Manager Role Tests

- [ ] Cannot create staff
- [ ] Cannot delete staff
- [ ] Cannot change roles
- [ ] Can approve loans
- [ ] Can void payments
- [ ] Can view (not export) audit logs

### 4. Staff Role Tests

- [ ] Cannot access Staff page
- [ ] Cannot access Audit page
- [ ] Can create borrowers
- [ ] Cannot delete borrowers
- [ ] Can create loans
- [ ] Cannot approve loans
- [ ] Can record payments
- [ ] Cannot void payments

### 5. Edge Cases

- [ ] Last admin protection works
- [ ] Self-demotion prevented
- [ ] Role changes logged
- [ ] Expired tokens rejected
- [ ] Invalid tokens rejected

---

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Security Tests

on: [push, pull_request]

jobs:
  security-tests:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run security tests
        run: node tests/security/negative-permission-tests.js
      
      - name: Run integration tests
        run: npm run test:integration
```

---

## Troubleshooting

### Common Test Failures

| Error | Cause | Solution |
|-------|-------|----------|
| "Module not found" | Path issue | Check import paths |
| "Permission not found" | Typo in code | Verify permission code |
| "roleHasPermission is not a function" | Import issue | Check exports |
| "Cannot read property of null" | Missing mock | Add proper mocks |

### Debugging Tips

1. **Enable verbose logging**:
   ```javascript
   process.env.DEBUG = 'security:*';
   ```

2. **Check permission registry**:
   ```javascript
   console.log(Object.keys(PERMISSIONS).length); // Should be 55
   ```

3. **Verify role mapping**:
   ```javascript
   console.log(ROLE_PERMISSIONS.admin.length); // Should be 55
   ```

---

*Document Version: 1.0*
*Last Updated: December 24, 2025*
