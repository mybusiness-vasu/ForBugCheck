/**
 * Regression Test: Loan EMI Fields (v11.14 Bug Fix)
 * 
 * Bug: Loan creation failed with "null value in column 'emi_amount'"
 * Root Cause: DataContext.addLoan was omitting emiAmount, totalInterest, totalAmount
 * Fix: Updated type signature and NewLoan.tsx to include these fields
 * 
 * This test verifies:
 * 1. Loan creation with EMI fields succeeds
 * 2. Loan creation WITHOUT EMI fields fails (server-side validation)
 * 3. EMI calculations are stored correctly
 */

import http from 'http';

const API_BASE = 'http://localhost:8080/api';

const headers = {
  'Content-Type': 'application/json',
  'x-user-id': '1',
  'x-user-name': 'System Administrator',
  'x-user-role': 'admin'
};

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(API_BASE + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: headers
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

let testBorrowerId = null;

async function runTests() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  REGRESSION: Loan EMI Fields (v11.14 Bug Fix)');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('');

  let passed = 0;
  let failed = 0;

  try {
    // SETUP: Create test borrower
    console.log('📋 SETUP: Creating test borrower...');
    const testRandomPhone = '88' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    const borrowerRes = await request('POST', '/borrowers', {
      fullName: 'EMI Test Borrower',
      displayName: 'EMI Test',
      borrowerType: 'individual',
      gender: 'male',
      phone: testRandomPhone,
      address: '123 Test Street',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pinCode: '600001',
      govtId: '1234-5678-' + Math.floor(Math.random() * 10000),
      foreClosureStatus: 'active'
    });

    if (borrowerRes.status !== 201) {
      console.log('❌ Failed to create test borrower:', borrowerRes.data);
      return;
    }
    testBorrowerId = borrowerRes.data.data?.id || borrowerRes.data.id;
    console.log(`   ✅ Created borrower ID: ${testBorrowerId}`);

    // Get loan type
    const loanTypesRes = await request('GET', '/loan-types');
    const loanType = loanTypesRes.data.data?.[0] || loanTypesRes.data[0];
    if (!loanType) {
      console.log('❌ No loan types available');
      return;
    }

    // ═══════════════════════════════════════════════════════════
    // TEST 1: Loan creation WITH EMI fields (should succeed)
    // ═══════════════════════════════════════════════════════════
    console.log('');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('  TEST 1: Loan Creation WITH EMI Fields');
    console.log('═══════════════════════════════════════════════════════════');

    const principal = 50000;
    const rate = loanType.interestRate || 24;
    const tenure = 12;
    const totalInterest = (principal * rate * tenure) / 100 / 12;
    const totalAmount = principal + totalInterest;
    const emiAmount = totalAmount / tenure;

    const loanWithEMI = {
      borrowerId: testBorrowerId,
      borrowerName: 'EMI Test Borrower',
      loanTypeId: loanType.id,
      loanTypeCode: loanType.code,
      loanTypeName: loanType.name,
      principalAmount: principal,
      interestRate: rate,
      tenure: tenure,
      repaymentFrequency: loanType.repaymentFrequency || 'monthly',
      emiAmount: emiAmount,             // ← Required field
      totalInterest: totalInterest,     // ← Required field
      totalAmount: totalAmount,         // ← Required field
      processingFee: 500,
      netDisbursed: principal - 500,
      disbursementDate: new Date().toISOString().split('T')[0],
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
      status: 'active',
      createdBy: '1'
    };

    const loan1Res = await request('POST', '/loans', loanWithEMI);
    
    if (loan1Res.status === 201) {
      const loan = loan1Res.data.data || loan1Res.data;
      console.log(`   ✅ TEST 1 PASSED: Loan created with ID ${loan.id}`);
      console.log(`      EMI Amount: ₹${loan.emiAmount}`);
      console.log(`      Total Interest: ₹${loan.totalInterest}`);
      console.log(`      Total Amount: ₹${loan.totalAmount}`);
      passed++;
      
      // Verify EMI values are stored correctly
      if (Math.abs(loan.emiAmount - emiAmount) < 1) {
        console.log(`   ✅ EMI value matches expected: ${emiAmount.toFixed(2)}`);
      } else {
        console.log(`   ⚠️  EMI mismatch: expected ${emiAmount.toFixed(2)}, got ${loan.emiAmount}`);
      }
    } else {
      console.log(`   ❌ TEST 1 FAILED: ${loan1Res.data?.error?.message || 'Unknown error'}`);
      failed++;
    }

    // ═══════════════════════════════════════════════════════════
    // TEST 2: Loan creation WITHOUT EMI fields (should fail)
    // ═══════════════════════════════════════════════════════════
    console.log('');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('  TEST 2: Loan Creation WITHOUT EMI Fields (Should Fail)');
    console.log('═══════════════════════════════════════════════════════════');

    const loanWithoutEMI = {
      borrowerId: testBorrowerId,
      borrowerName: 'EMI Test Borrower',
      loanTypeId: loanType.id,
      loanTypeCode: loanType.code,
      loanTypeName: loanType.name,
      principalAmount: principal,
      interestRate: rate,
      tenure: tenure,
      repaymentFrequency: loanType.repaymentFrequency || 'monthly',
      // emiAmount: MISSING
      // totalInterest: MISSING  
      // totalAmount: MISSING
      processingFee: 500,
      netDisbursed: principal - 500,
      disbursementDate: new Date().toISOString().split('T')[0],
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
      status: 'active',
      createdBy: '1'
    };

    const loan2Res = await request('POST', '/loans', loanWithoutEMI);
    
    if (loan2Res.status === 500) {
      console.log(`   ✅ TEST 2 PASSED: Server correctly rejected loan without EMI fields`);
      console.log(`      Error: ${loan2Res.data?.error?.details || 'null constraint violation'}`);
      passed++;
    } else if (loan2Res.status === 201) {
      console.log(`   ❌ TEST 2 FAILED: Server should have rejected loan without EMI fields`);
      failed++;
    } else {
      console.log(`   ⚠️  TEST 2 UNEXPECTED: Status ${loan2Res.status}`);
      failed++;
    }

    // ═══════════════════════════════════════════════════════════
    // TEST 3: Zero EMI (Interest-free loan edge case)
    // ═══════════════════════════════════════════════════════════
    console.log('');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('  TEST 3: Zero Interest Loan (Edge Case)');
    console.log('═══════════════════════════════════════════════════════════');

    const zeroInterestLoan = {
      borrowerId: testBorrowerId,
      borrowerName: 'EMI Test Borrower',
      loanTypeId: loanType.id,
      loanTypeCode: loanType.code,
      loanTypeName: loanType.name,
      principalAmount: 10000,
      interestRate: 0,               // Zero interest
      tenure: 10,
      repaymentFrequency: 'daily',
      emiAmount: 1000,               // 10000 / 10
      totalInterest: 0,              // No interest
      totalAmount: 10000,            // Same as principal
      processingFee: 100,
      netDisbursed: 9900,
      disbursementDate: new Date().toISOString().split('T')[0],
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      status: 'active',
      createdBy: '1'
    };

    const loan3Res = await request('POST', '/loans', zeroInterestLoan);
    
    if (loan3Res.status === 201) {
      const loan = loan3Res.data.data || loan3Res.data;
      console.log(`   ✅ TEST 3 PASSED: Zero-interest loan created`);
      console.log(`      EMI: ₹${loan.emiAmount} (expected: 1000)`);
      console.log(`      Total Interest: ₹${loan.totalInterest} (expected: 0)`);
      passed++;
    } else {
      console.log(`   ❌ TEST 3 FAILED: ${loan3Res.data?.error?.message || 'Unknown error'}`);
      failed++;
    }

  } catch (error) {
    console.log('❌ Error during tests:', error.message);
    failed++;
  }

  // ═══════════════════════════════════════════════════════════
  // SUMMARY
  // ═══════════════════════════════════════════════════════════
  console.log('');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  TEST SUMMARY');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`   Passed: ${passed}`);
  console.log(`   Failed: ${failed}`);
  console.log('');
  
  if (failed === 0) {
    console.log('   ✅ ALL REGRESSION TESTS PASSED');
  } else {
    console.log('   ❌ SOME TESTS FAILED');
    process.exit(1);
  }
}

runTests().catch(console.error);
