/**
 * User Management & RBAC Tests
 * 
 * CRITICAL: These tests verify the strict RBAC implementation.
 * All tests MUST pass for the system to be considered secure.
 */

import assert from 'assert';

const API_BASE = process.env.API_URL || 'http://localhost:8080/api';

// Test Users
const ADMIN_USER = { id: '1', username: 'admin', password: 'admin123' };
const STAFF_USER = { id: '2', username: 'ravikumar', password: 'staff123' };

let adminSession = null;
let staffSession = null;
let createdUserId = null;

async function makeRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.userId && { 'X-User-Id': options.userId }),
    ...options.headers
  };

  try {
    const response = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const data = await response.json();
    return { status: response.status, data, ok: response.ok };
  } catch (error) {
    return { status: 0, error: error.message, ok: false };
  }
}

async function login(username, password) {
  return makeRequest('/auth/login', {
    method: 'POST',
    body: { username, password }
  });
}

// ============================================
// Test Suite: Authentication
// ============================================
async function testAuthentication() {
  console.log('\n=== Authentication Tests ===\n');
  
  // Test 1: Admin Login
  console.log('Test 1: Admin Login');
  const adminLogin = await login(ADMIN_USER.username, ADMIN_USER.password);
  assert(adminLogin.ok, 'Admin login should succeed');
  assert(adminLogin.data.data.role === 'admin', 'Admin should have admin role');
  adminSession = adminLogin.data.data;
  console.log('✓ Admin login successful');
  
  // Test 2: Staff Login
  console.log('Test 2: Staff Login');
  const staffLogin = await login(STAFF_USER.username, STAFF_USER.password);
  assert(staffLogin.ok, 'Staff login should succeed');
  assert(staffLogin.data.data.role === 'staff', 'Staff should have staff role');
  staffSession = staffLogin.data.data;
  console.log('✓ Staff login successful');
  
  // Test 3: Invalid Login
  console.log('Test 3: Invalid Login');
  const invalidLogin = await login('invalid', 'invalid');
  assert(!invalidLogin.ok, 'Invalid login should fail');
  assert(invalidLogin.status === 401, 'Invalid login should return 401');
  console.log('✓ Invalid login rejected');
  
  // Test 4: Inactive User Login
  console.log('Test 4: Verify admin identity');
  const adminCheck = await makeRequest('/auth/me', { userId: adminSession.id });
  assert(adminCheck.ok, 'Admin should be able to get own info');
  assert(adminCheck.data.data.role === 'admin', 'Admin role should persist');
  console.log('✓ Admin identity verified');
}

// ============================================
// Test Suite: User List Access Control
// ============================================
async function testUserListAccess() {
  console.log('\n=== User List Access Control Tests ===\n');
  
  // Test 1: Admin can see all users
  console.log('Test 1: Admin sees all users');
  const adminUsers = await makeRequest('/users', { userId: adminSession.id });
  assert(adminUsers.ok, 'Admin should be able to list users');
  assert(Array.isArray(adminUsers.data.data), 'Should return array of users');
  assert(adminUsers.data.data.length > 1, 'Admin should see multiple users');
  console.log(`✓ Admin sees ${adminUsers.data.data.length} users`);
  
  // Test 2: Staff can only see self
  console.log('Test 2: Staff sees only self');
  const staffUsers = await makeRequest('/users', { userId: staffSession.id });
  assert(staffUsers.ok, 'Staff should be able to list users');
  assert(Array.isArray(staffUsers.data.data), 'Should return array');
  assert(staffUsers.data.data.length === 1, 'Staff should see only themselves');
  assert(staffUsers.data.data[0].id === staffSession.id, 'Staff should see their own record');
  console.log('✓ Staff sees only self');
  
  // Test 3: Unauthenticated access denied
  console.log('Test 3: Unauthenticated access denied');
  const noAuth = await makeRequest('/users');
  assert(!noAuth.ok, 'Unauthenticated should be denied');
  assert(noAuth.status === 401, 'Should return 401');
  console.log('✓ Unauthenticated access denied');
}

// ============================================
// Test Suite: User Creation (Admin Only)
// ============================================
async function testUserCreation() {
  console.log('\n=== User Creation Tests ===\n');
  
  // Use unique phone number based on timestamp
  const uniquePhone = '99' + Date.now().toString().slice(-8);
  
  const newUser = {
    username: 'testuser' + Date.now(),
    password: 'test123456',
    fullName: 'Test User',
    role: 'staff',
    phone: uniquePhone,
    joiningDate: new Date().toISOString().split('T')[0]
  };
  
  // Test 1: Staff cannot create users
  console.log('Test 1: Staff cannot create users');
  const staffCreate = await makeRequest('/users', {
    method: 'POST',
    userId: staffSession.id,
    body: newUser
  });
  assert(!staffCreate.ok, 'Staff should not be able to create users');
  assert(staffCreate.status === 403, 'Should return 403 Forbidden');
  console.log('✓ Staff user creation denied');
  
  // Test 2: Admin can create users
  console.log('Test 2: Admin can create users');
  const adminCreate = await makeRequest('/users', {
    method: 'POST',
    userId: adminSession.id,
    body: newUser
  });
  assert(adminCreate.ok, 'Admin should be able to create users');
  assert(adminCreate.data.data.username === newUser.username.toLowerCase(), 'Username should match');
  createdUserId = adminCreate.data.data.id;
  console.log(`✓ Admin created user ${createdUserId}`);
  
  // Test 3: Cannot create with duplicate username
  console.log('Test 3: Duplicate username rejected');
  const dupCreate = await makeRequest('/users', {
    method: 'POST',
    userId: adminSession.id,
    body: { ...newUser, phone: '9876543211' }
  });
  assert(!dupCreate.ok, 'Duplicate username should fail');
  console.log('✓ Duplicate username rejected');
  
  // Test 4: Validation - short password
  console.log('Test 4: Short password rejected');
  const shortPass = await makeRequest('/users', {
    method: 'POST',
    userId: adminSession.id,
    body: { ...newUser, username: 'test2', phone: '9876543212', password: '123' }
  });
  assert(!shortPass.ok, 'Short password should fail');
  console.log('✓ Short password rejected');
  
  // Test 5: Validation - invalid phone
  console.log('Test 5: Invalid phone rejected');
  const badPhone = await makeRequest('/users', {
    method: 'POST',
    userId: adminSession.id,
    body: { ...newUser, username: 'test3', phone: '123' }
  });
  assert(!badPhone.ok, 'Invalid phone should fail');
  console.log('✓ Invalid phone rejected');
}

// ============================================
// Test Suite: User Update Access Control
// ============================================
async function testUserUpdate() {
  console.log('\n=== User Update Tests ===\n');
  
  // Test 1: Admin can update any user
  console.log('Test 1: Admin can update any user');
  const adminUpdate = await makeRequest(`/users/${createdUserId}`, {
    method: 'PUT',
    userId: adminSession.id,
    body: { fullName: 'Updated Test User', city: 'Chennai' }
  });
  assert(adminUpdate.ok, 'Admin should be able to update user');
  assert(adminUpdate.data.data.fullName === 'Updated Test User', 'Name should be updated');
  console.log('✓ Admin updated user');
  
  // Test 2: Staff can update own profile (limited fields)
  console.log('Test 2: Staff can update own profile');
  const staffSelfUpdate = await makeRequest(`/users/${staffSession.id}`, {
    method: 'PUT',
    userId: staffSession.id,
    body: { fullName: 'Ravi Kumar Updated', city: 'Mumbai' }
  });
  assert(staffSelfUpdate.ok, 'Staff should be able to update own profile');
  console.log('✓ Staff updated own profile');
  
  // Test 3: Staff cannot update others
  console.log('Test 3: Staff cannot update others');
  const staffOtherUpdate = await makeRequest(`/users/${createdUserId}`, {
    method: 'PUT',
    userId: staffSession.id,
    body: { fullName: 'Hacked Name' }
  });
  assert(!staffOtherUpdate.ok, 'Staff should not be able to update others');
  assert(staffOtherUpdate.status === 403, 'Should return 403');
  console.log('✓ Staff cannot update others');
  
  // Test 4: Staff cannot change own role
  console.log('Test 4: Staff cannot change own role');
  const staffRoleChange = await makeRequest(`/users/${staffSession.id}`, {
    method: 'PUT',
    userId: staffSession.id,
    body: { role: 'admin' }
  });
  assert(!staffRoleChange.ok, 'Staff should not be able to change role');
  console.log('✓ Staff cannot change own role');
  
  // Test 5: Admin can change user role
  console.log('Test 5: Admin can change user role');
  const adminRoleChange = await makeRequest(`/users/${createdUserId}`, {
    method: 'PUT',
    userId: adminSession.id,
    body: { role: 'manager' }
  });
  assert(adminRoleChange.ok, 'Admin should be able to change role');
  assert(adminRoleChange.data.data.role === 'manager', 'Role should be updated');
  console.log('✓ Admin changed user role');
}

// ============================================
// Test Suite: Password Management
// ============================================
async function testPasswordManagement() {
  console.log('\n=== Password Management Tests ===\n');
  
  // Test 1: Admin can reset any user's password
  console.log('Test 1: Admin can reset user password');
  const adminReset = await makeRequest(`/users/${createdUserId}/reset-password`, {
    method: 'POST',
    userId: adminSession.id,
    body: { newPassword: 'newpass123' }
  });
  assert(adminReset.ok, 'Admin should be able to reset password');
  console.log('✓ Admin reset password');
  
  // Test 2: Staff cannot reset others' password
  console.log('Test 2: Staff cannot reset others password');
  const staffReset = await makeRequest(`/users/${createdUserId}/reset-password`, {
    method: 'POST',
    userId: staffSession.id,
    body: { newPassword: 'hacked123' }
  });
  assert(!staffReset.ok, 'Staff should not be able to reset others password');
  assert(staffReset.status === 403, 'Should return 403');
  console.log('✓ Staff cannot reset others password');
  
  // Test 3: Password validation
  console.log('Test 3: Short password rejected');
  const shortPass = await makeRequest(`/users/${createdUserId}/reset-password`, {
    method: 'POST',
    userId: adminSession.id,
    body: { newPassword: '123' }
  });
  assert(!shortPass.ok, 'Short password should fail');
  console.log('✓ Short password rejected');
}

// ============================================
// Test Suite: User Status Toggle
// ============================================
async function testStatusToggle() {
  console.log('\n=== Status Toggle Tests ===\n');
  
  // Test 1: Admin can toggle user status
  console.log('Test 1: Admin can toggle user status');
  const toggleResult = await makeRequest(`/users/${createdUserId}/toggle-status`, {
    method: 'POST',
    userId: adminSession.id
  });
  assert(toggleResult.ok, 'Admin should be able to toggle status');
  console.log(`✓ User status toggled to ${toggleResult.data.data.status}`);
  
  // Test 2: Staff cannot toggle status
  console.log('Test 2: Staff cannot toggle status');
  const staffToggle = await makeRequest(`/users/${createdUserId}/toggle-status`, {
    method: 'POST',
    userId: staffSession.id
  });
  assert(!staffToggle.ok, 'Staff should not be able to toggle status');
  assert(staffToggle.status === 403, 'Should return 403');
  console.log('✓ Staff cannot toggle status');
  
  // Test 3: Admin cannot toggle own status
  console.log('Test 3: Admin cannot toggle own status');
  const selfToggle = await makeRequest(`/users/${adminSession.id}/toggle-status`, {
    method: 'POST',
    userId: adminSession.id
  });
  assert(!selfToggle.ok, 'Admin should not be able to toggle own status');
  console.log('✓ Admin cannot toggle own status');
  
  // Re-activate for further tests
  await makeRequest(`/users/${createdUserId}/toggle-status`, {
    method: 'POST',
    userId: adminSession.id
  });
}

// ============================================
// Test Suite: User Deletion
// ============================================
async function testUserDeletion() {
  console.log('\n=== User Deletion Tests ===\n');
  
  // Test 1: Staff cannot delete users
  console.log('Test 1: Staff cannot delete users');
  const staffDelete = await makeRequest(`/users/${createdUserId}`, {
    method: 'DELETE',
    userId: staffSession.id
  });
  assert(!staffDelete.ok, 'Staff should not be able to delete users');
  assert(staffDelete.status === 403, 'Should return 403');
  console.log('✓ Staff cannot delete users');
  
  // Test 2: Admin cannot delete self
  console.log('Test 2: Admin cannot delete self');
  const selfDelete = await makeRequest(`/users/${adminSession.id}`, {
    method: 'DELETE',
    userId: adminSession.id
  });
  assert(!selfDelete.ok, 'Admin should not be able to delete self');
  console.log('✓ Admin cannot delete self');
  
  // Test 3: Admin can delete other users
  console.log('Test 3: Admin can delete other users');
  const adminDelete = await makeRequest(`/users/${createdUserId}`, {
    method: 'DELETE',
    userId: adminSession.id
  });
  assert(adminDelete.ok, 'Admin should be able to delete users');
  console.log('✓ Admin deleted user');
  
  // Test 4: Verify user is deleted
  console.log('Test 4: Verify user is deleted');
  const verifyDelete = await makeRequest(`/users/${createdUserId}`, {
    userId: adminSession.id
  });
  assert(!verifyDelete.ok, 'Deleted user should not be found');
  assert(verifyDelete.status === 404, 'Should return 404');
  console.log('✓ User deletion verified');
}

// ============================================
// Test Suite: Last Admin Protection
// ============================================
async function testLastAdminProtection() {
  console.log('\n=== Last Admin Protection Tests ===\n');
  
  // Get count of admins
  const users = await makeRequest('/users', { userId: adminSession.id });
  const adminCount = users.data.data.filter(u => u.role === 'admin' && u.status === 'active').length;
  
  console.log(`Current active admin count: ${adminCount}`);
  
  if (adminCount === 1) {
    // Test 1: Cannot demote last admin
    console.log('Test 1: Cannot demote last admin');
    const demoteResult = await makeRequest(`/users/${adminSession.id}`, {
      method: 'PUT',
      userId: adminSession.id,
      body: { role: 'staff' }
    });
    // This might succeed in updating other fields but not role
    // Check if role is still admin
    const checkUser = await makeRequest(`/users/${adminSession.id}`, { userId: adminSession.id });
    assert(checkUser.data.data.role === 'admin', 'Last admin role should not change');
    console.log('✓ Last admin demotion prevented');
    
    // Test 2: Cannot deactivate last admin
    console.log('Test 2: Cannot deactivate last admin');
    const deactivateResult = await makeRequest(`/users/${adminSession.id}/toggle-status`, {
      method: 'POST',
      userId: adminSession.id
    });
    assert(!deactivateResult.ok, 'Should not be able to deactivate last admin');
    console.log('✓ Last admin deactivation prevented');
  } else {
    console.log('⚠ Skipping last admin tests (multiple admins exist)');
  }
}

// ============================================
// Test Suite: Permissions Endpoint
// ============================================
async function testPermissionsEndpoint() {
  console.log('\n=== Permissions Endpoint Tests ===\n');
  
  // Test 1: Admin gets full permissions
  console.log('Test 1: Admin permissions');
  const adminPerms = await makeRequest('/users/me/permissions', { userId: adminSession.id });
  assert(adminPerms.ok, 'Should get admin permissions');
  assert(adminPerms.data.data.role === 'admin', 'Role should be admin');
  assert(adminPerms.data.data.permissions.includes('user:create'), 'Admin should have user:create');
  assert(adminPerms.data.data.permissions.includes('user:delete'), 'Admin should have user:delete');
  console.log(`✓ Admin has ${adminPerms.data.data.permissions.length} permissions`);
  
  // Test 2: Staff gets limited permissions
  console.log('Test 2: Staff permissions');
  const staffPerms = await makeRequest('/users/me/permissions', { userId: staffSession.id });
  assert(staffPerms.ok, 'Should get staff permissions');
  assert(staffPerms.data.data.role === 'staff', 'Role should be staff');
  assert(!staffPerms.data.data.permissions.includes('user:create'), 'Staff should not have user:create');
  assert(!staffPerms.data.data.permissions.includes('user:delete'), 'Staff should not have user:delete');
  console.log(`✓ Staff has ${staffPerms.data.data.permissions.length} permissions`);
}

// ============================================
// Main Test Runner
// ============================================
async function runAllTests() {
  console.log('╔════════════════════════════════════════════════════╗');
  console.log('║   USER MANAGEMENT & RBAC TEST SUITE                ║');
  console.log('║   CRITICAL: All tests must pass for security       ║');
  console.log('╚════════════════════════════════════════════════════╝');
  
  let passed = 0;
  let failed = 0;
  
  const testSuites = [
    { name: 'Authentication', fn: testAuthentication },
    { name: 'User List Access Control', fn: testUserListAccess },
    { name: 'User Creation', fn: testUserCreation },
    { name: 'User Update', fn: testUserUpdate },
    { name: 'Password Management', fn: testPasswordManagement },
    { name: 'Status Toggle', fn: testStatusToggle },
    { name: 'User Deletion', fn: testUserDeletion },
    { name: 'Last Admin Protection', fn: testLastAdminProtection },
    { name: 'Permissions Endpoint', fn: testPermissionsEndpoint }
  ];
  
  for (const suite of testSuites) {
    try {
      await suite.fn();
      passed++;
      console.log(`\n✓ ${suite.name} - PASSED`);
    } catch (error) {
      failed++;
      console.error(`\n✗ ${suite.name} - FAILED`);
      console.error(`  Error: ${error.message}`);
    }
  }
  
  console.log('\n╔════════════════════════════════════════════════════╗');
  console.log(`║   RESULTS: ${passed} PASSED, ${failed} FAILED                     ║`);
  console.log('╚════════════════════════════════════════════════════╝');
  
  if (failed > 0) {
    console.log('\n⚠️  CRITICAL: RBAC tests failed. System is NOT secure.');
    process.exit(1);
  } else {
    console.log('\n✅ All RBAC tests passed. System is secure.');
    process.exit(0);
  }
}

// Run tests
runAllTests().catch(err => {
  console.error('Test runner failed:', err);
  process.exit(1);
});
