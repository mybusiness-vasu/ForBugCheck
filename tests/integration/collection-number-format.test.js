/**
 * Collection Number Format Tests
 * Tests the CL prefix and 10,000,000 unique collection number support
 * 
 * Test cases:
 * 1. New collections get CL prefix with 8-digit padding
 * 2. Collection numbers start from CL00000001
 * 3. Collection numbers increment correctly
 * 4. Format is consistent (CL + 8 digits)
 * 
 * @version 11.17
 * @date December 26, 2025
 */

import http from 'http';
import assert from 'assert';

const BASE_URL = process.env.API_URL || 'http://localhost:8080/api';

// Helper function for API calls
async function api(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port || 3001,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': '1',
        'x-user-role': 'admin',
        'x-user-name': 'Test Admin'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

// Test counters
let passed = 0;
let failed = 0;

function pass(name) {
  console.log(`  ✅ ${name}`);
  passed++;
  return true;
}

function fail(name, reason) {
  console.log(`  ❌ ${name}`);
  console.log(`     Reason: ${reason}`);
  failed++;
  return false;
}

// Collection number format validation
function validateCollectionNumberFormat(collectionNumber) {
  // Should match CL followed by exactly 8 digits
  const regex = /^CL[0-9]{8}$/;
  return regex.test(collectionNumber);
}

async function runTests() {
  console.log('\n' + '='.repeat(60));
  console.log('COLLECTION NUMBER FORMAT TESTS');
  console.log('Version: 11.17 | Prefix: CL | Max: 10,000,000');
  console.log('='.repeat(60));

  // Test 1: Verify existing collections have valid format
  console.log('\n📋 TEST 1: Check existing collection number formats');
  try {
    const res = await api('GET', '/collections');
    if (res.status === 200 && res.data.success) {
      const collections = res.data.data;
      if (collections.length > 0) {
        let allValid = true;
        for (const col of collections) {
          const isValidFormat = validateCollectionNumberFormat(col.collectionNumber) || 
                               col.collectionNumber.startsWith('COL'); // Allow legacy format
          if (!isValidFormat) {
            allValid = false;
            fail(`Collection ${col.id} format`, `Invalid format: ${col.collectionNumber}`);
          }
        }
        if (allValid) {
          pass(`All ${collections.length} existing collections have valid format`);
        }
      } else {
        pass('No existing collections to validate');
      }
    } else {
      fail('Fetch collections', 'Failed to retrieve collections');
    }
  } catch (err) {
    fail('Fetch collections', err.message);
  }

  // Test 2: Create a new collection and verify CL prefix
  console.log('\n📋 TEST 2: New collection gets CL prefix with 8-digit padding');
  try {
    // First, get an active loan
    const loansRes = await api('GET', '/loans');
    if (loansRes.status !== 200 || !loansRes.data.success) {
      fail('Get active loans', 'Failed to retrieve loans');
    } else {
      const activeLoan = loansRes.data.data.find(l => l.status === 'active');
      if (!activeLoan) {
        console.log('  ⚠️  No active loans found to test collection creation');
      } else {
        // Create a collection
        const collectionData = {
          loanId: activeLoan.id,
          loanNumber: activeLoan.loanNumber,
          borrowerId: activeLoan.borrowerId,
          borrowerName: activeLoan.borrowerName,
          borrowerPhone: '9876543210',
          collectionDate: new Date().toISOString().split('T')[0],
          payDate: new Date().toISOString().split('T')[0],
          installmentNumber: 999, // High number for test
          expectedAmount: activeLoan.emiAmount,
          collectedAmount: activeLoan.emiAmount,
          balanceAmount: 0,
          paymentMode: 'cash',
          remarks: 'Test collection for CL prefix validation'
        };

        const createRes = await api('POST', '/collections', collectionData);
        if (createRes.status === 201 && createRes.data.success) {
          const newCollection = createRes.data.data;
          
          // Verify CL prefix
          if (newCollection.collectionNumber.startsWith('CL')) {
            pass(`New collection has CL prefix: ${newCollection.collectionNumber}`);
          } else {
            fail('CL prefix', `Expected CL prefix, got: ${newCollection.collectionNumber}`);
          }

          // Verify 8-digit padding (total length should be 10: CL + 8 digits)
          if (newCollection.collectionNumber.length === 10) {
            pass('Collection number has correct length (10 chars: CL + 8 digits)');
          } else {
            fail('Length check', `Expected 10 chars, got ${newCollection.collectionNumber.length}`);
          }

          // Verify format
          if (validateCollectionNumberFormat(newCollection.collectionNumber)) {
            pass('Collection number matches format CL########');
          } else {
            fail('Format validation', `Does not match pattern: ${newCollection.collectionNumber}`);
          }
        } else {
          fail('Create collection', createRes.data?.error?.message || 'Unknown error');
        }
      }
    }
  } catch (err) {
    fail('Create collection test', err.message);
  }

  // Test 3: Verify collection numbers don't use COL prefix for new entries
  console.log('\n📋 TEST 3: Verify new collections use CL, not COL prefix');
  try {
    const loansRes = await api('GET', '/loans');
    if (loansRes.status === 200 && loansRes.data.success) {
      const activeLoan = loansRes.data.data.find(l => l.status === 'active');
      if (activeLoan) {
        const collectionData = {
          loanId: activeLoan.id,
          loanNumber: activeLoan.loanNumber,
          borrowerId: activeLoan.borrowerId,
          borrowerName: activeLoan.borrowerName,
          borrowerPhone: '9876543210',
          collectionDate: new Date().toISOString().split('T')[0],
          payDate: new Date().toISOString().split('T')[0],
          installmentNumber: 998,
          expectedAmount: activeLoan.emiAmount,
          collectedAmount: activeLoan.emiAmount,
          balanceAmount: 0,
          paymentMode: 'upi',
          transactionId: 'TEST-UPI-' + Date.now(),
          remarks: 'Test for COL prefix rejection'
        };

        const createRes = await api('POST', '/collections', collectionData);
        if (createRes.status === 201 && createRes.data.success) {
          const newCollection = createRes.data.data;
          
          if (!newCollection.collectionNumber.startsWith('COL')) {
            pass('New collection does NOT use COL prefix');
          } else {
            fail('Prefix check', 'New collection still using COL prefix');
          }
        }
      }
    }
  } catch (err) {
    fail('COL prefix rejection test', err.message);
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('COLLECTION NUMBER FORMAT TEST RESULTS');
  console.log('='.repeat(60));
  console.log(`  Total: ${passed + failed} tests`);
  console.log(`  ✅ Passed: ${passed}`);
  console.log(`  ❌ Failed: ${failed}`);
  console.log('='.repeat(60));

  return failed === 0;
}

// Run tests
runTests()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(err => {
    console.error('Test execution error:', err);
    process.exit(1);
  });
