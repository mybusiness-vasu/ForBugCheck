/**
 * API Endpoint Test Suite
 * Tests all CRUD operations with validation
 * Run with: node test-api-endpoints.js
 */

const BASE_URL = 'http://localhost:3000/api';

// Helper function to make API calls
async function apiCall(method, endpoint, data = null) {
  const url = `${BASE_URL}${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  if (data) {
    options.body = JSON.stringify(data);
  }
  
  const response = await fetch(url, options);
  const result = await response.json();
  return { status: response.status, data: result };
}

// Test results tracker
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

function logTest(name, passed, message = '') {
  const status = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${status}: ${name}`);
  if (message) console.log(`   ${message}`);
  
  results.tests.push({ name, passed, message });
  if (passed) results.passed++;
  else results.failed++;
}

// Test storage for created entities
const testData = {
  borrowerId: null,
  loanTypeId: null,
  loanId: null,
  staffId: null,
  repaymentMethodId: null
};

// ============ BORROWER TESTS ============

async function testCreateBorrower() {
  console.log('\n📋 Testing Borrower Operations...');
  
  // Valid create
  const validBorrower = {
    fullName: 'Test Borrower',
    displayName: 'Test',
    gender: 'male',
    phone: '9876543210',
    email: 'test@example.com',
    address: '123 Test St',
    city: 'Test City',
    state: 'Test State',
    pinCode: '123456'
  };
  
  const result = await apiCall('POST', '/borrowers', validBorrower);
  if (result.status === 201 && result.data.success) {
    testData.borrowerId = result.data.data.id;
    logTest('Create Borrower - Valid Data', true, `ID: ${testData.borrowerId}`);
  } else {
    logTest('Create Borrower - Valid Data', false, JSON.stringify(result.data));
  }
}

async function testCreateBorrowerInvalidPhone() {
  // Invalid phone (not 10 digits)
  const invalidPhone = {
    fullName: 'Test Invalid Phone',
    displayName: 'Test',
    gender: 'male',
    phone: '123', // Invalid
    address: '123 Test St',
    city: 'Test City',
    state: 'Test State',
    pinCode: '123456'
  };
  
  const result = await apiCall('POST', '/borrowers', invalidPhone);
  if (result.status === 400 && !result.data.success) {
    logTest('Create Borrower - Invalid Phone', true, 'Correctly rejected');
  } else {
    logTest('Create Borrower - Invalid Phone', false, 'Should have been rejected');
  }
}

async function testUpdateBorrower() {
  if (!testData.borrowerId) {
    logTest('Update Borrower', false, 'No borrower ID available');
    return;
  }
  
  const updates = {
    displayName: 'Updated Test',
    status: 'active'
  };
  
  const result = await apiCall('PUT', `/borrowers/${testData.borrowerId}`, updates);
  if (result.status === 200 && result.data.success) {
    logTest('Update Borrower - Partial Update', true);
  } else {
    logTest('Update Borrower - Partial Update', false, JSON.stringify(result.data));
  }
}

async function testUpdateBorrowerEmptyFields() {
  if (!testData.borrowerId) {
    logTest('Update Borrower - Empty Fields', false, 'No borrower ID available');
    return;
  }
  
  // Update with some empty fields (should not fail validation)
  const updates = {
    email: '',
    landline: ''
  };
  
  const result = await apiCall('PUT', `/borrowers/${testData.borrowerId}`, updates);
  if (result.status === 200 && result.data.success) {
    logTest('Update Borrower - Empty Optional Fields', true);
  } else {
    logTest('Update Borrower - Empty Optional Fields', false, JSON.stringify(result.data));
  }
}

// ============ LOAN TYPE TESTS ============

async function testCreateLoanType() {
  console.log('\n📋 Testing Loan Type Operations...');
  
  const validLoanType = {
    name: 'Test Loan Type',
    description: 'Test loan type for testing',
    interestRate: 12.5,
    minAmount: 10000,
    maxAmount: 100000,
    minTenure: 6,
    maxTenure: 24,
    repaymentFrequency: 'monthly',
    processingFee: 500
  };
  
  const result = await apiCall('POST', '/loan-types', validLoanType);
  if (result.status === 201 && result.data.success) {
    testData.loanTypeId = result.data.data.id;
    logTest('Create Loan Type - Valid Data', true, `ID: ${testData.loanTypeId}`);
  } else {
    logTest('Create Loan Type - Valid Data', false, JSON.stringify(result.data));
  }
}

async function testCreateLoanTypeInvalidRate() {
  // Invalid interest rate (> 100)
  const invalidRate = {
    name: 'Invalid Rate Loan',
    interestRate: 150, // Invalid
    minAmount: 10000,
    maxAmount: 100000,
    minTenure: 6,
    maxTenure: 24,
    repaymentFrequency: 'monthly',
    processingFee: 500
  };
  
  const result = await apiCall('POST', '/loan-types', invalidRate);
  if (result.status === 400 && !result.data.success) {
    logTest('Create Loan Type - Invalid Interest Rate', true, 'Correctly rejected');
  } else {
    logTest('Create Loan Type - Invalid Interest Rate', false, 'Should have been rejected');
  }
}

async function testUpdateLoanType() {
  if (!testData.loanTypeId) {
    logTest('Update Loan Type', false, 'No loan type ID available');
    return;
  }
  
  const updates = {
    description: 'Updated description',
    interestRate: 13.5
  };
  
  const result = await apiCall('PUT', `/loan-types/${testData.loanTypeId}`, updates);
  if (result.status === 200 && result.data.success) {
    logTest('Update Loan Type - Partial Update', true);
  } else {
    logTest('Update Loan Type - Partial Update', false, JSON.stringify(result.data));
  }
}

// ============ LOAN TESTS ============

async function testCreateLoan() {
  console.log('\n📋 Testing Loan Operations...');
  
  if (!testData.borrowerId || !testData.loanTypeId) {
    logTest('Create Loan', false, 'Missing borrower or loan type ID');
    return;
  }
  
  const validLoan = {
    borrowerId: testData.borrowerId,
    borrowerName: 'Test Borrower',
    loanTypeId: testData.loanTypeId,
    loanTypeName: 'Test Loan Type',
    principalAmount: 50000,
    interestRate: 12.5,
    tenure: 12,
    repaymentFrequency: 'monthly',
    emiAmount: 4450,
    totalInterest: 3400,
    totalAmount: 53400,
    processingFee: 500,
    netDisbursed: 49500,
    disbursementDate: '2025-01-01',
    startDate: '2025-01-01',
    endDate: '2025-12-31'
  };
  
  const result = await apiCall('POST', '/loans', validLoan);
  if (result.status === 201 && result.data.success) {
    testData.loanId = result.data.data.id;
    logTest('Create Loan - Valid Data', true, `ID: ${testData.loanId}`);
  } else {
    logTest('Create Loan - Valid Data', false, JSON.stringify(result.data));
  }
}

async function testCreateLoanInvalidAmount() {
  if (!testData.borrowerId || !testData.loanTypeId) {
    logTest('Create Loan - Invalid Amount', false, 'Missing dependencies');
    return;
  }
  
  const invalidLoan = {
    borrowerId: testData.borrowerId,
    loanTypeId: testData.loanTypeId,
    principalAmount: -1000, // Invalid negative
    tenure: 12,
    disbursementDate: '2025-01-01'
  };
  
  const result = await apiCall('POST', '/loans', invalidLoan);
  if (result.status === 400 && !result.data.success) {
    logTest('Create Loan - Negative Amount', true, 'Correctly rejected');
  } else {
    logTest('Create Loan - Negative Amount', false, 'Should have been rejected');
  }
}

async function testUpdateLoan() {
  if (!testData.loanId) {
    logTest('Update Loan', false, 'No loan ID available');
    return;
  }
  
  const updates = {
    status: 'active',
    foreclosureType: 'voluntary'
  };
  
  const result = await apiCall('PUT', `/loans/${testData.loanId}`, updates);
  if (result.status === 200 && result.data.success) {
    logTest('Update Loan - Status and Foreclosure', true);
  } else {
    logTest('Update Loan - Status and Foreclosure', false, JSON.stringify(result.data));
  }
}

// ============ COLLECTION TESTS ============

async function testCreateCollection() {
  console.log('\n📋 Testing Collection Operations...');
  
  if (!testData.loanId || !testData.borrowerId) {
    logTest('Create Collection', false, 'Missing loan or borrower ID');
    return;
  }
  
  const validCollection = {
    loanId: testData.loanId,
    loanNumber: 'LN00001',
    borrowerId: testData.borrowerId,
    borrowerName: 'Test Borrower',
    borrowerPhone: '9876543210',
    collectionDate: '2025-01-15',
    payDate: '2025-01-15',
    installmentNumber: 1,
    expectedAmount: 4450,
    collectedAmount: 4450,
    paymentMode: 'cash'
  };
  
  const result = await apiCall('POST', '/collections', validCollection);
  if (result.status === 201 && result.data.success) {
    logTest('Create Collection - Valid Data', true);
  } else {
    logTest('Create Collection - Valid Data', false, JSON.stringify(result.data));
  }
}

async function testCreateCollectionInvalidMode() {
  if (!testData.loanId || !testData.borrowerId) {
    logTest('Create Collection - Invalid Mode', false, 'Missing dependencies');
    return;
  }
  
  const invalidCollection = {
    loanId: testData.loanId,
    borrowerId: testData.borrowerId,
    collectionDate: '2025-01-15',
    collectedAmount: 4450,
    paymentMode: 'invalid_mode' // Invalid
  };
  
  const result = await apiCall('POST', '/collections', invalidCollection);
  if (result.status === 400 && !result.data.success) {
    logTest('Create Collection - Invalid Payment Mode', true, 'Correctly rejected');
  } else {
    logTest('Create Collection - Invalid Payment Mode', false, 'Should have been rejected');
  }
}

// ============ STAFF TESTS ============

async function testCreateStaff() {
  console.log('\n📋 Testing Staff Operations...');
  
  const validStaff = {
    fullName: 'Test Staff Member',
    role: 'Loan Officer',
    phone: '9876543210',
    email: 'staff@example.com',
    address: '456 Staff St',
    joiningDate: '2025-01-01'
  };
  
  const result = await apiCall('POST', '/staff', validStaff);
  if (result.status === 201 && result.data.success) {
    testData.staffId = result.data.data.id;
    logTest('Create Staff - Valid Data', true, `ID: ${testData.staffId}`);
  } else {
    logTest('Create Staff - Valid Data', false, JSON.stringify(result.data));
  }
}

async function testUpdateStaff() {
  if (!testData.staffId) {
    logTest('Update Staff', false, 'No staff ID available');
    return;
  }
  
  const updates = {
    role: 'Senior Loan Officer',
    status: 'active'
  };
  
  const result = await apiCall('PUT', `/staff/${testData.staffId}`, updates);
  if (result.status === 200 && result.data.success) {
    logTest('Update Staff - Partial Update', true);
  } else {
    logTest('Update Staff - Partial Update', false, JSON.stringify(result.data));
  }
}

// ============ REPAYMENT METHOD TESTS ============

async function testCreateRepaymentMethod() {
  console.log('\n📋 Testing Repayment Method Operations...');
  
  const validMethod = {
    name: 'Test Bank Account',
    type: 'bank_account',
    accountNumber: '1234567890',
    ifscCode: 'TEST0001234',
    bankName: 'Test Bank',
    branchName: 'Test Branch'
  };
  
  const result = await apiCall('POST', '/repayment-methods', validMethod);
  if (result.status === 201 && result.data.success) {
    testData.repaymentMethodId = result.data.data.id;
    logTest('Create Repayment Method - Valid Data', true, `ID: ${testData.repaymentMethodId}`);
  } else {
    logTest('Create Repayment Method - Valid Data', false, JSON.stringify(result.data));
  }
}

async function testUpdateRepaymentMethod() {
  if (!testData.repaymentMethodId) {
    logTest('Update Repayment Method', false, 'No repayment method ID available');
    return;
  }
  
  const updates = {
    branchName: 'Updated Branch'
  };
  
  const result = await apiCall('PUT', `/repayment-methods/${testData.repaymentMethodId}`, updates);
  if (result.status === 200 && result.data.success) {
    logTest('Update Repayment Method - Partial Update', true);
  } else {
    logTest('Update Repayment Method - Partial Update', false, JSON.stringify(result.data));
  }
}

// ============ CLEANUP ============

async function cleanup() {
  console.log('\n🧹 Cleaning up test data...');
  
  // Delete in reverse order of dependencies
  if (testData.repaymentMethodId) {
    await apiCall('DELETE', `/repayment-methods/${testData.repaymentMethodId}`);
  }
  if (testData.staffId) {
    await apiCall('DELETE', `/staff/${testData.staffId}`);
  }
  // Note: Cannot delete loan (no endpoint) and collection (no endpoint)
  if (testData.loanTypeId) {
    await apiCall('DELETE', `/loan-types/${testData.loanTypeId}`);
  }
  if (testData.borrowerId) {
    await apiCall('DELETE', `/borrowers/${testData.borrowerId}`);
  }
  
  console.log('✓ Cleanup complete');
}

// ============ RUN ALL TESTS ============

async function runAllTests() {
  console.log('🚀 Starting API Endpoint Test Suite...\n');
  console.log(`Testing API at: ${BASE_URL}\n`);
  
  try {
    // Borrower tests
    await testCreateBorrower();
    await testCreateBorrowerInvalidPhone();
    await testUpdateBorrower();
    await testUpdateBorrowerEmptyFields();
    
    // Loan Type tests
    await testCreateLoanType();
    await testCreateLoanTypeInvalidRate();
    await testUpdateLoanType();
    
    // Loan tests
    await testCreateLoan();
    await testCreateLoanInvalidAmount();
    await testUpdateLoan();
    
    // Collection tests
    await testCreateCollection();
    await testCreateCollectionInvalidMode();
    
    // Staff tests
    await testCreateStaff();
    await testUpdateStaff();
    
    // Repayment Method tests
    await testCreateRepaymentMethod();
    await testUpdateRepaymentMethod();
    
    // Cleanup
    await cleanup();
    
    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(50));
    console.log(`✅ Passed: ${results.passed}`);
    console.log(`❌ Failed: ${results.failed}`);
    console.log(`📈 Total: ${results.passed + results.failed}`);
    console.log(`🎯 Success Rate: ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);
    
    if (results.failed > 0) {
      console.log('\n❌ Failed Tests:');
      results.tests.filter(t => !t.passed).forEach(t => {
        console.log(`   - ${t.name}`);
        if (t.message) console.log(`     ${t.message}`);
      });
    }
    
  } catch (error) {
    console.error('\n💥 Test suite error:', error);
    process.exit(1);
  }
}

// Run tests
runAllTests();
