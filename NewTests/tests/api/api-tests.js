/**
 * API Test Suite - Node.js Version
 * Run with: node api-tests.js
 */

const http = require('http');
const https = require('https');

// Configuration
const API_BASE = process.env.API_URL || 'http://localhost:3000/api';
const VERBOSE = process.env.VERBOSE === 'true';

// Test counters
let passed = 0;
let failed = 0;
const results = [];

// Colors for console
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m'
};

function log(msg, color = 'reset') {
  console.log(`${colors[color]}${msg}${colors.reset}`);
}

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;
    
    const reqOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': '1',
        'X-User-Name': 'Test User',
        'X-User-Role': 'admin',
        ...options.headers
      }
    };

    const req = client.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ 
            status: res.statusCode, 
            data: data ? JSON.parse(data) : null,
            headers: res.headers
          });
        } catch (e) {
          resolve({ status: res.statusCode, data: data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(30000, () => reject(new Error('Timeout')));

    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function test(name, testFn) {
  try {
    const result = await testFn();
    if (result) {
      passed++;
      log(`  ✓ ${name}`, 'green');
      results.push({ name, status: 'PASS' });
    } else {
      failed++;
      log(`  ✗ ${name}`, 'red');
      results.push({ name, status: 'FAIL' });
    }
  } catch (error) {
    failed++;
    log(`  ✗ ${name}: ${error.message}`, 'red');
    results.push({ name, status: 'FAIL', error: error.message });
  }
}

// ============ TEST SUITES ============

async function runHealthTests() {
  log('\n=== HEALTH CHECK TESTS ===', 'cyan');
  
  await test('Health endpoint returns 200', async () => {
    const res = await makeRequest(`${API_BASE}/health`);
    return res.status === 200;
  });

  await test('Health shows database connected', async () => {
    const res = await makeRequest(`${API_BASE}/health`);
    return res.data?.data?.database === 'connected';
  });
}

async function runBorrowerTests() {
  log('\n=== BORROWER API TESTS ===', 'cyan');
  
  await test('GET /borrowers returns array', async () => {
    const res = await makeRequest(`${API_BASE}/borrowers`);
    return res.status === 200 && Array.isArray(res.data?.data);
  });

  await test('POST /borrowers creates borrower', async () => {
    const res = await makeRequest(`${API_BASE}/borrowers`, {
      method: 'POST',
      body: {
        fullName: `Test Borrower ${Date.now()}`,
        displayName: 'Test',
        phone: `90${Math.floor(Math.random() * 100000000)}`,
        address: 'Test', city: 'Test', state: 'Test', pinCode: '600001',
        govtId: `TEST-${Date.now()}`, gender: 'male', borrowerType: 'individual'
      }
    });
    if (res.status === 201 && res.data?.data?.id) {
      // Cleanup
      await makeRequest(`${API_BASE}/borrowers/${res.data.data.id}`, { method: 'DELETE' });
      return true;
    }
    return false;
  });
}

async function runLoanTests() {
  log('\n=== LOAN API TESTS ===', 'cyan');
  
  await test('GET /loans returns array', async () => {
    const res = await makeRequest(`${API_BASE}/loans`);
    return res.status === 200 && Array.isArray(res.data?.data);
  });

  await test('GET /loan-types returns array', async () => {
    const res = await makeRequest(`${API_BASE}/loan-types`);
    return res.status === 200 && Array.isArray(res.data?.data);
  });
}

async function runCollectionTests() {
  log('\n=== COLLECTION API TESTS ===', 'cyan');
  
  await test('GET /collections returns array', async () => {
    const res = await makeRequest(`${API_BASE}/collections`);
    return res.status === 200 && Array.isArray(res.data?.data);
  });
}

async function runStatsTests() {
  log('\n=== STATISTICS API TESTS ===', 'cyan');
  
  await test('GET /stats returns statistics', async () => {
    const res = await makeRequest(`${API_BASE}/stats`);
    return res.status === 200 && res.data?.data?.totalBorrowers !== undefined;
  });

  await test('Stats contains required fields', async () => {
    const res = await makeRequest(`${API_BASE}/stats`);
    const stats = res.data?.data;
    return stats?.activeLoans !== undefined && 
           stats?.totalDisbursed !== undefined &&
           stats?.collectionRate !== undefined;
  });
}

async function runAuthTests() {
  log('\n=== AUTHENTICATION API TESTS ===', 'cyan');
  
  await test('POST /auth/login with valid credentials', async () => {
    const res = await makeRequest(`${API_BASE}/auth/login`, {
      method: 'POST',
      body: { username: 'admin', password: 'admin123' }
    });
    return res.status === 200 && res.data?.data?.id;
  });

  await test('POST /auth/login with invalid credentials returns 401', async () => {
    const res = await makeRequest(`${API_BASE}/auth/login`, {
      method: 'POST',
      body: { username: 'admin', password: 'wrongpassword' }
    });
    return res.status === 401;
  });
}

async function runAuditTests() {
  log('\n=== AUDIT LOG API TESTS ===', 'cyan');
  
  await test('GET /audit-logs returns logs', async () => {
    const res = await makeRequest(`${API_BASE}/audit-logs`);
    return res.status === 200 && res.data?.data?.logs !== undefined;
  });

  await test('GET /audit-logs/summary/stats returns stats', async () => {
    const res = await makeRequest(`${API_BASE}/audit-logs/summary/stats`);
    return res.status === 200 && res.data?.data?.totalLogs !== undefined;
  });
}

// ============ MAIN ============

async function main() {
  log('\n╔════════════════════════════════════════════╗', 'cyan');
  log('║   SMART SMALL FINANCE - API TEST SUITE     ║', 'cyan');
  log('╚════════════════════════════════════════════╝', 'cyan');
  log(`\nAPI Base URL: ${API_BASE}`);

  const startTime = Date.now();

  await runHealthTests();
  await runBorrowerTests();
  await runLoanTests();
  await runCollectionTests();
  await runStatsTests();
  await runAuthTests();
  await runAuditTests();

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  log('\n════════════════════════════════════════════', 'cyan');
  log(`Total: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`, 
      failed > 0 ? 'red' : 'green');
  log(`Duration: ${duration}s`);
  log('════════════════════════════════════════════\n', 'cyan');

  process.exit(failed > 0 ? 1 : 0);
}

main().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
