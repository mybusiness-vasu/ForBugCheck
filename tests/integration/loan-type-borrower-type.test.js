/**
 * Loan Type Borrower Type Test
 * Tests that the borrowerType field is correctly saved and retrieved for loan types
 * 
 * v11.19 - Fix for borrowerType not being saved
 */

const API_BASE = process.env.API_URL || 'http://localhost:3001/api';

async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });
  return response.json();
}

async function runTests() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  LOAN TYPE BORROWER TYPE TEST');
  console.log('  Testing borrowerType field persistence (v11.19 fix)');
  console.log('═══════════════════════════════════════════════════════════\n');

  let passed = 0;
  let failed = 0;
  const testResults = [];

  // Test 1: Create Individual Loan Type
  console.log('Test 1: Create Individual Loan Type');
  try {
    const individualLoanType = {
      name: 'Test Individual Loan ' + Date.now(),
      description: 'Test individual loan type',
      borrowerType: 'individual',
      interestRate: 12,
      minAmount: 10000,
      maxAmount: 100000,
      minTenure: 6,
      maxTenure: 24,
      repaymentFrequency: 'monthly',
      processingFee: 1,
      latePaymentPenalty: 2
    };

    const createIndividualResult = await fetchAPI('/loan-types', {
      method: 'POST',
      body: JSON.stringify(individualLoanType)
    });

    if (createIndividualResult.success && createIndividualResult.data.borrowerType === 'individual') {
      console.log('  ✅ PASSED: Individual loan type created with borrowerType = "individual"');
      console.log(`     Created: ${createIndividualResult.data.code} - ${createIndividualResult.data.name}`);
      console.log(`     borrowerType: ${createIndividualResult.data.borrowerType}`);
      passed++;
      testResults.push({ test: 'Create Individual Loan Type', status: 'PASSED', loanTypeId: createIndividualResult.data.id });
    } else {
      console.log('  ❌ FAILED: borrowerType not saved correctly');
      console.log(`     Expected: "individual", Got: "${createIndividualResult.data?.borrowerType}"`);
      console.log(`     Response: ${JSON.stringify(createIndividualResult)}`);
      failed++;
      testResults.push({ test: 'Create Individual Loan Type', status: 'FAILED' });
    }
  } catch (error) {
    console.log(`  ❌ FAILED: ${error.message}`);
    failed++;
    testResults.push({ test: 'Create Individual Loan Type', status: 'FAILED', error: error.message });
  }

  console.log('');

  // Test 2: Create Business Loan Type
  console.log('Test 2: Create Business Loan Type');
  let businessLoanTypeId = null;
  try {
    const businessLoanType = {
      name: 'Test Business Loan ' + Date.now(),
      description: 'Test business loan type',
      borrowerType: 'business',
      interestRate: 15,
      minAmount: 50000,
      maxAmount: 500000,
      minTenure: 12,
      maxTenure: 36,
      repaymentFrequency: 'monthly',
      processingFee: 2,
      latePaymentPenalty: 3
    };

    const createBusinessResult = await fetchAPI('/loan-types', {
      method: 'POST',
      body: JSON.stringify(businessLoanType)
    });

    if (createBusinessResult.success && createBusinessResult.data.borrowerType === 'business') {
      console.log('  ✅ PASSED: Business loan type created with borrowerType = "business"');
      console.log(`     Created: ${createBusinessResult.data.code} - ${createBusinessResult.data.name}`);
      console.log(`     borrowerType: ${createBusinessResult.data.borrowerType}`);
      businessLoanTypeId = createBusinessResult.data.id;
      passed++;
      testResults.push({ test: 'Create Business Loan Type', status: 'PASSED', loanTypeId: businessLoanTypeId });
    } else {
      console.log('  ❌ FAILED: borrowerType not saved correctly');
      console.log(`     Expected: "business", Got: "${createBusinessResult.data?.borrowerType}"`);
      console.log(`     Response: ${JSON.stringify(createBusinessResult)}`);
      failed++;
      testResults.push({ test: 'Create Business Loan Type', status: 'FAILED' });
    }
  } catch (error) {
    console.log(`  ❌ FAILED: ${error.message}`);
    failed++;
    testResults.push({ test: 'Create Business Loan Type', status: 'FAILED', error: error.message });
  }

  console.log('');

  // Test 3: Fetch All Loan Types and Verify borrowerType persisted
  console.log('Test 3: Verify borrowerType persists in GET /loan-types');
  try {
    const allLoanTypes = await fetchAPI('/loan-types');
    
    if (allLoanTypes.success && allLoanTypes.data.length > 0) {
      // Find our business loan type
      const businessType = allLoanTypes.data.find(lt => lt.id === businessLoanTypeId);
      
      if (businessType && businessType.borrowerType === 'business') {
        console.log('  ✅ PASSED: borrowerType correctly retrieved from database');
        console.log(`     Found: ${businessType.code} - ${businessType.name}`);
        console.log(`     borrowerType: ${businessType.borrowerType}`);
        passed++;
        testResults.push({ test: 'Verify borrowerType persists', status: 'PASSED' });
      } else if (businessType) {
        console.log('  ❌ FAILED: borrowerType not retrieved correctly');
        console.log(`     Expected: "business", Got: "${businessType.borrowerType}"`);
        failed++;
        testResults.push({ test: 'Verify borrowerType persists', status: 'FAILED' });
      } else {
        console.log('  ⚠️  SKIPPED: Could not find test loan type');
        testResults.push({ test: 'Verify borrowerType persists', status: 'SKIPPED' });
      }
    } else {
      console.log('  ❌ FAILED: Could not retrieve loan types');
      failed++;
      testResults.push({ test: 'Verify borrowerType persists', status: 'FAILED' });
    }
  } catch (error) {
    console.log(`  ❌ FAILED: ${error.message}`);
    failed++;
    testResults.push({ test: 'Verify borrowerType persists', status: 'FAILED', error: error.message });
  }

  console.log('');

  // Test 4: Update Loan Type borrowerType from individual to business
  console.log('Test 4: Update borrowerType (individual -> business)');
  try {
    // Create a new individual loan type to update
    const newIndividualType = {
      name: 'Test Update Loan ' + Date.now(),
      description: 'Test loan type for update',
      borrowerType: 'individual',
      interestRate: 10,
      minAmount: 5000,
      maxAmount: 50000,
      minTenure: 3,
      maxTenure: 12,
      repaymentFrequency: 'monthly',
      processingFee: 1,
      latePaymentPenalty: 1
    };

    const createResult = await fetchAPI('/loan-types', {
      method: 'POST',
      body: JSON.stringify(newIndividualType)
    });

    if (createResult.success) {
      // Now update it to business
      const updateResult = await fetchAPI(`/loan-types/${createResult.data.id}`, {
        method: 'PUT',
        body: JSON.stringify({ borrowerType: 'business' })
      });

      if (updateResult.success && updateResult.data.borrowerType === 'business') {
        console.log('  ✅ PASSED: borrowerType successfully updated');
        console.log(`     Before: individual -> After: ${updateResult.data.borrowerType}`);
        passed++;
        testResults.push({ test: 'Update borrowerType', status: 'PASSED' });
      } else {
        console.log('  ❌ FAILED: borrowerType update failed');
        console.log(`     Expected: "business", Got: "${updateResult.data?.borrowerType}"`);
        failed++;
        testResults.push({ test: 'Update borrowerType', status: 'FAILED' });
      }
    } else {
      console.log('  ❌ FAILED: Could not create test loan type');
      failed++;
      testResults.push({ test: 'Update borrowerType', status: 'FAILED' });
    }
  } catch (error) {
    console.log(`  ❌ FAILED: ${error.message}`);
    failed++;
    testResults.push({ test: 'Update borrowerType', status: 'FAILED', error: error.message });
  }

  console.log('');

  // Summary
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  TEST SUMMARY');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`  Total Tests: ${passed + failed}`);
  console.log(`  ✅ Passed: ${passed}`);
  console.log(`  ❌ Failed: ${failed}`);
  console.log('═══════════════════════════════════════════════════════════\n');

  // Cleanup - Delete test loan types
  console.log('Cleaning up test data...');
  for (const result of testResults) {
    if (result.loanTypeId) {
      try {
        await fetchAPI(`/loan-types/${result.loanTypeId}`, { method: 'DELETE' });
        console.log(`  Deleted test loan type: ${result.loanTypeId}`);
      } catch (e) {
        // Ignore cleanup errors
      }
    }
  }

  if (failed > 0) {
    console.log('\n❌ TESTS FAILED');
    process.exit(1);
  } else {
    console.log('\n✅ ALL TESTS PASSED');
    process.exit(0);
  }
}

runTests().catch(error => {
  console.error('Test runner error:', error);
  process.exit(1);
});
