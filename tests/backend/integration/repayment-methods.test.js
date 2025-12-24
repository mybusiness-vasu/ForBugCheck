/**
 * Comprehensive Repayment Methods API Tests
 * 
 * Tests for the new Repayment Methods features:
 * 1. Unique Method ID generation (RM0001, RM0002, etc.)
 * 2. Soft-delete only (no hard delete allowed)
 * 3. Enable/Disable functionality via isActive flag
 * 4. Audit trail logging for all operations
 * 
 * Run with: node tests/backend/integration/repayment-methods.test.js
 */

const BASE_URL = process.env.API_URL || 'http://localhost:3000/api';

const testResults = {
  passed: 0,
  failed: 0,
  errors: []
};

async function apiRequest(method, endpoint, data = null) {
  const options = {
    method,
    headers: { 
      'Content-Type': 'application/json',
      'X-User-ID': '1',
      'X-User-Name': 'Test Admin',
      'X-User-Role': 'admin'
    }
  };
  if (data) options.body = JSON.stringify(data);
  
  const response = await fetch(`${BASE_URL}${endpoint}`, options);
  const json = await response.json().catch(() => null);
  return { status: response.status, data: json };
}

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`✅ PASS: ${testName}`);
    testResults.passed++;
  } else {
    console.log(`❌ FAIL: ${testName} ${details}`);
    testResults.failed++;
    testResults.errors.push({ test: testName, details });
  }
}

// ============================================================================
// METHOD ID (CODE) TESTS
// ============================================================================

async function testMethodIdGeneration() {
  console.log('\n' + '='.repeat(60));
  console.log('METHOD ID GENERATION TESTS');
  console.log('='.repeat(60));

  // MID-001: Create method returns a code field
  const method1 = {
    name: 'Test Method ' + Date.now(),
    type: 'cash',
    expectedRealizationDays: 0,
    isActive: true
  };

  let res = await apiRequest('POST', '/repayment-methods', method1);
  assert(
    res.status === 201 && res.data?.data?.code,
    'MID-001: Create method returns Method ID field',
    `Got Method ID: ${res.data?.data?.code}`
  );

  const createdCode1 = res.data?.data?.code;
  const createdId1 = res.data?.data?.id;

  // MID-002: Method ID format is RM followed by 4 digits
  const codePattern = /^RM\d{4}$/;
  assert(
    codePattern.test(createdCode1),
    'MID-002: Method ID format is RM#### (e.g., RM0001)',
    `Got: ${createdCode1}`
  );

  // MID-003: Second method gets next sequential code
  const method2 = {
    name: 'Test Method 2 ' + Date.now(),
    type: 'upi',
    receivingBank: 'SBI',
    accountNumber: '1234567890',
    ifscCode: 'SBIN0001234',
    expectedRealizationDays: 1,
    isActive: true
  };

  res = await apiRequest('POST', '/repayment-methods', method2);
  const createdCode2 = res.data?.data?.code;
  
  // Parse numeric parts and check sequence
  const num1 = parseInt(createdCode1.substring(2));
  const num2 = parseInt(createdCode2.substring(2));
  assert(
    num2 > num1,
    'MID-003: Sequential method gets higher code number',
    `First: ${createdCode1}, Second: ${createdCode2}`
  );

  const createdId2 = res.data?.data?.id;

  // MID-004: GET all methods includes Method ID field
  res = await apiRequest('GET', '/repayment-methods');
  const methods = res.data?.data || [];
  const allHaveCode = methods.every(m => m.code && typeof m.code === 'string');
  assert(
    allHaveCode,
    'MID-004: GET all methods includes Method ID field for all',
    `Methods without Method ID: ${methods.filter(m => !m.code).length}`
  );

  // MID-005: GET returns methods sorted (newest first based on Method ID)
  const codes = methods.map(m => m.code).filter(c => c.startsWith('RM'));
  const sortedDesc = [...codes].sort().reverse();
  assert(
    JSON.stringify(codes) === JSON.stringify(sortedDesc) || codes.length < 2,
    'MID-005: Methods are returned in order (with newest Method IDs first)',
    `Method IDs: ${codes.slice(0, 5).join(', ')}`
  );

  // MID-006: Method ID is unique
  res = await apiRequest('GET', '/repayment-methods');
  const allCodes = (res.data?.data || []).map(m => m.code);
  const uniqueCodes = [...new Set(allCodes)];
  assert(
    allCodes.length === uniqueCodes.length,
    'MID-006: All Method IDs are unique',
    `Total: ${allCodes.length}, Unique: ${uniqueCodes.length}`
  );

  // MID-007: Method ID is immutable (cannot be changed via update)
  if (createdId1) {
    res = await apiRequest('PUT', `/repayment-methods/${createdId1}`, {
      code: 'RM9999',
      name: 'Attempted Code Change'
    });
    // Fetch the method to verify Method ID hasn't changed
    res = await apiRequest('GET', '/repayment-methods');
    const updatedMethod = (res.data?.data || []).find(m => m.id === createdId1);
    assert(
      updatedMethod?.code === createdCode1,
      'MID-007: Method ID is immutable (cannot be changed)',
      `Original: ${createdCode1}, After update: ${updatedMethod?.code}`
    );
  }

  return { createdId1, createdId2, createdCode1, createdCode2 };
}

// ============================================================================
// NO DELETE (SOFT-DELETE ONLY) TESTS
// ============================================================================

async function testNoHardDelete(methodIds) {
  console.log('\n' + '='.repeat(60));
  console.log('NO HARD DELETE (SOFT-DELETE ONLY) TESTS');
  console.log('='.repeat(60));

  // NHD-001: DELETE endpoint returns 403 Forbidden
  if (methodIds?.createdId1) {
    const res = await apiRequest('DELETE', `/repayment-methods/${methodIds.createdId1}`);
    assert(
      res.status === 403,
      'NHD-001: DELETE returns 403 Forbidden status',
      `Got status: ${res.status}`
    );

    // NHD-002: DELETE returns appropriate error message
    assert(
      res.data?.error?.includes('Use the disable option') || 
      res.data?.message?.includes('Use the disable option'),
      'NHD-002: DELETE returns message about using disable option',
      `Got: ${JSON.stringify(res.data)}`
    );

    // NHD-003: Method still exists after DELETE attempt
    const getRes = await apiRequest('GET', '/repayment-methods');
    const methodExists = (getRes.data?.data || []).some(m => m.id === methodIds.createdId1);
    assert(
      methodExists,
      'NHD-003: Method still exists after DELETE attempt',
      `Method ID: ${methodIds.createdId1}`
    );
  }

  // NHD-004: DELETE with invalid ID also returns 403 (not 404)
  const res = await apiRequest('DELETE', '/repayment-methods/99999');
  assert(
    res.status === 403,
    'NHD-004: DELETE with any ID returns 403 (endpoint disabled)',
    `Got status: ${res.status}`
  );
}

// ============================================================================
// ENABLE/DISABLE (SOFT-DELETE) TESTS
// ============================================================================

async function testEnableDisable(methodIds) {
  console.log('\n' + '='.repeat(60));
  console.log('ENABLE/DISABLE (SOFT-DELETE) TESTS');
  console.log('='.repeat(60));

  // ED-001: Disable method via PUT (set isActive to false)
  if (methodIds?.createdId1) {
    let res = await apiRequest('PUT', `/repayment-methods/${methodIds.createdId1}`, {
      isActive: false
    });
    assert(
      res.status === 200,
      'ED-001: Disable method via PUT returns 200',
      `Got status: ${res.status}`
    );

    // ED-002: Verify method is now inactive
    res = await apiRequest('GET', '/repayment-methods');
    const disabledMethod = (res.data?.data || []).find(m => m.id === methodIds.createdId1);
    assert(
      disabledMethod?.isActive === false,
      'ED-002: Method isActive is now false',
      `isActive: ${disabledMethod?.isActive}`
    );

    // ED-003: Enable method via PUT (set isActive to true)
    res = await apiRequest('PUT', `/repayment-methods/${methodIds.createdId1}`, {
      isActive: true
    });
    assert(
      res.status === 200,
      'ED-003: Enable method via PUT returns 200',
      `Got status: ${res.status}`
    );

    // ED-004: Verify method is now active again
    res = await apiRequest('GET', '/repayment-methods');
    const enabledMethod = (res.data?.data || []).find(m => m.id === methodIds.createdId1);
    assert(
      enabledMethod?.isActive === true,
      'ED-004: Method isActive is now true',
      `isActive: ${enabledMethod?.isActive}`
    );
  }

  // ED-005: Update other fields while disabling
  if (methodIds?.createdId2) {
    const newName = 'Updated And Disabled ' + Date.now();
    let res = await apiRequest('PUT', `/repayment-methods/${methodIds.createdId2}`, {
      name: newName,
      isActive: false
    });
    
    res = await apiRequest('GET', '/repayment-methods');
    const updatedMethod = (res.data?.data || []).find(m => m.id === methodIds.createdId2);
    assert(
      updatedMethod?.name === newName && updatedMethod?.isActive === false,
      'ED-005: Can update name and disable simultaneously',
      `Name: ${updatedMethod?.name}, isActive: ${updatedMethod?.isActive}`
    );
  }

  // ED-006: Both active and inactive methods are returned by GET
  let res = await apiRequest('GET', '/repayment-methods');
  const activeCount = (res.data?.data || []).filter(m => m.isActive === true).length;
  const inactiveCount = (res.data?.data || []).filter(m => m.isActive === false).length;
  assert(
    activeCount > 0 && inactiveCount > 0,
    'ED-006: GET returns both active and inactive methods',
    `Active: ${activeCount}, Inactive: ${inactiveCount}`
  );
}

// ============================================================================
// AUDIT TRAIL TESTS
// ============================================================================

async function testAuditTrail(methodIds) {
  console.log('\n' + '='.repeat(60));
  console.log('AUDIT TRAIL TESTS');
  console.log('='.repeat(60));

  // AT-001: Create operation is logged
  const newMethod = {
    name: 'Audit Test Method ' + Date.now(),
    type: 'bank_transfer',
    receivingBank: 'HDFC',
    accountNumber: '9876543210',
    ifscCode: 'HDFC0001234',
    expectedRealizationDays: 2,
    isActive: true
  };

  let res = await apiRequest('POST', '/repayment-methods', newMethod);
  const auditMethodId = res.data?.data?.id;
  const auditMethodCode = res.data?.data?.code;

  // Wait a moment for audit log to be written
  await new Promise(resolve => setTimeout(resolve, 100));

  // AT-001: Fetch audit history for the created method
  res = await apiRequest('GET', `/audit/entity/repayment_method/${auditMethodId}`);
  const logs = res.data?.data || [];
  const createLog = logs.find(l => l.action === 'CREATE');
  assert(
    createLog !== undefined,
    'AT-001: CREATE action is logged in audit trail',
    `Found logs: ${logs.map(l => l.action).join(', ')}`
  );

  // AT-002: Create log has new_values
  assert(
    createLog?.new_values && createLog.new_values.name === newMethod.name,
    'AT-002: CREATE log contains new_values with method data',
    `new_values: ${JSON.stringify(createLog?.new_values)?.substring(0, 100)}`
  );

  // AT-003: Update operation is logged
  res = await apiRequest('PUT', `/repayment-methods/${auditMethodId}`, {
    name: 'Updated Audit Test',
    isActive: false
  });

  await new Promise(resolve => setTimeout(resolve, 100));

  res = await apiRequest('GET', `/audit/entity/repayment_method/${auditMethodId}`);
  const updateLogs = (res.data?.data || []).filter(l => l.action === 'UPDATE');
  assert(
    updateLogs.length > 0,
    'AT-003: UPDATE action is logged in audit trail',
    `Update logs count: ${updateLogs.length}`
  );

  // AT-004: Update log has changes (old and new values)
  const lastUpdate = updateLogs[updateLogs.length - 1];
  assert(
    lastUpdate?.changes && Object.keys(lastUpdate.changes).length > 0,
    'AT-004: UPDATE log contains changes with old/new values',
    `Changes: ${JSON.stringify(lastUpdate?.changes)?.substring(0, 100)}`
  );

  // AT-005: Update log shows isActive change (disable operation)
  const isActiveChange = lastUpdate?.changes?.isActive || lastUpdate?.changes?.is_active;
  assert(
    isActiveChange && isActiveChange.old === true && isActiveChange.new === false,
    'AT-005: UPDATE log tracks isActive disable change',
    `isActive change: ${JSON.stringify(isActiveChange)}`
  );

  // AT-006: Entity name in audit uses method code
  assert(
    lastUpdate?.entity_name?.includes(auditMethodCode) || 
    createLog?.entity_name?.includes(auditMethodCode),
    'AT-006: Audit log entity_name includes method code',
    `Entity names: ${createLog?.entity_name}, ${lastUpdate?.entity_name}`
  );

  // AT-007: User info is captured in audit
  assert(
    createLog?.user_name || createLog?.performed_by,
    'AT-007: Audit log captures user information',
    `User: ${createLog?.user_name || createLog?.performed_by}`
  );

  return auditMethodId;
}

// ============================================================================
// FIELD VALIDATION TESTS
// ============================================================================

async function testFieldValidation() {
  console.log('\n' + '='.repeat(60));
  console.log('FIELD VALIDATION TESTS');
  console.log('='.repeat(60));

  // FV-001: Name is required
  let res = await apiRequest('POST', '/repayment-methods', {
    type: 'cash',
    isActive: true
  });
  assert(
    res.status === 400 || res.status === 422,
    'FV-001: Name is required (rejects empty name)',
    `Status: ${res.status}`
  );

  // FV-002: Type is required
  res = await apiRequest('POST', '/repayment-methods', {
    name: 'Test Method',
    isActive: true
  });
  assert(
    res.status === 400 || res.status === 422,
    'FV-002: Type is required',
    `Status: ${res.status}`
  );

  // FV-003: Type must be valid enum value
  res = await apiRequest('POST', '/repayment-methods', {
    name: 'Invalid Type Test',
    type: 'invalid_type',
    isActive: true
  });
  assert(
    res.status === 400 || res.status === 422,
    'FV-003: Invalid type is rejected',
    `Status: ${res.status}`
  );

  // FV-004: Valid types are accepted
  const validTypes = ['cash', 'upi', 'bank_transfer', 'cheque'];
  for (const type of validTypes) {
    res = await apiRequest('POST', '/repayment-methods', {
      name: `Valid ${type} Test ${Date.now()}`,
      type: type,
      receivingBank: type !== 'cash' ? 'Test Bank' : undefined,
      accountNumber: type !== 'cash' ? '1234567890' : undefined,
      ifscCode: type !== 'cash' ? 'TEST0001234' : undefined,
      expectedRealizationDays: type === 'cash' ? 0 : 1,
      isActive: true
    });
    assert(
      res.status === 201,
      `FV-004-${type}: Type '${type}' is accepted`,
      `Status: ${res.status}`
    );
  }

  // FV-005: expectedRealizationDays must be non-negative
  res = await apiRequest('POST', '/repayment-methods', {
    name: 'Negative Days Test',
    type: 'cash',
    expectedRealizationDays: -1,
    isActive: true
  });
  assert(
    res.status === 400 || res.status === 422 || (res.status === 201 && res.data?.data?.expectedRealizationDays >= 0),
    'FV-005: Negative expectedRealizationDays handled',
    `Status: ${res.status}`
  );
}

// ============================================================================
// RESPONSE FORMAT TESTS
// ============================================================================

async function testResponseFormat() {
  console.log('\n' + '='.repeat(60));
  console.log('RESPONSE FORMAT TESTS');
  console.log('='.repeat(60));

  // RF-001: GET returns data wrapper
  let res = await apiRequest('GET', '/repayment-methods');
  assert(
    res.data?.data && Array.isArray(res.data.data),
    'RF-001: GET returns { data: [...] } format',
    `Keys: ${Object.keys(res.data || {}).join(', ')}`
  );

  // RF-002: POST returns data wrapper with created object
  res = await apiRequest('POST', '/repayment-methods', {
    name: 'Response Format Test ' + Date.now(),
    type: 'cash',
    expectedRealizationDays: 0,
    isActive: true
  });
  assert(
    res.data?.data && res.data.data.id && res.data.data.code,
    'RF-002: POST returns { data: { id, code, ... } } format',
    `Keys: ${Object.keys(res.data?.data || {}).join(', ')}`
  );

  const createdId = res.data?.data?.id;

  // RF-003: PUT returns updated object
  if (createdId) {
    res = await apiRequest('PUT', `/repayment-methods/${createdId}`, {
      name: 'Updated Response Format'
    });
    assert(
      res.data?.data && res.data.data.id === createdId,
      'RF-003: PUT returns updated object in data wrapper',
      `Returned ID: ${res.data?.data?.id}`
    );
  }

  // RF-004: All expected fields are present in response
  const expectedFields = [
    'id', 'code', 'name', 'type', 'receivingBank', 'accountNumber',
    'ifscCode', 'branchLocation', 'expectedRealizationDays', 'isActive', 'createdAt'
  ];
  
  res = await apiRequest('GET', '/repayment-methods');
  const method = (res.data?.data || [])[0];
  if (method) {
    const missingFields = expectedFields.filter(f => !(f in method));
    assert(
      missingFields.length === 0,
      'RF-004: All expected fields are present in response',
      `Missing: ${missingFields.join(', ')}`
    );
  }

  // RF-005: code field format in list
  const methods = res.data?.data || [];
  const allCodesValid = methods.every(m => m.code && /^RM\d{4}$/.test(m.code));
  assert(
    allCodesValid || methods.length === 0,
    'RF-005: All methods have valid code format (RM####)',
    `Invalid codes: ${methods.filter(m => !m.code || !/^RM\d{4}$/.test(m.code)).map(m => m.code).join(', ')}`
  );
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================

async function runAllTests() {
  console.log('\n' + '═'.repeat(60));
  console.log('REPAYMENT METHODS COMPREHENSIVE TESTS');
  console.log('═'.repeat(60));
  console.log(`API URL: ${BASE_URL}`);
  console.log(`Started: ${new Date().toISOString()}`);

  try {
    // Run test suites in order
    const methodIds = await testMethodIdGeneration();
    await testNoHardDelete(methodIds);
    await testEnableDisable(methodIds);
    await testAuditTrail(methodIds);
    await testFieldValidation();
    await testResponseFormat();

  } catch (error) {
    console.error('\n❌ Test suite error:', error.message);
    testResults.failed++;
    testResults.errors.push({ test: 'Test Suite', details: error.message });
  }

  // Print summary
  console.log('\n' + '═'.repeat(60));
  console.log('TEST SUMMARY');
  console.log('═'.repeat(60));
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`Total: ${testResults.passed + testResults.failed}`);
  
  if (testResults.errors.length > 0) {
    console.log('\nFailed Tests:');
    testResults.errors.forEach(e => {
      console.log(`  - ${e.test}: ${e.details}`);
    });
  }

  console.log(`\nCompleted: ${new Date().toISOString()}`);
  
  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Run tests
runAllTests();
