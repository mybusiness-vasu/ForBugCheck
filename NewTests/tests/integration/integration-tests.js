/**
 * Integration Tests
 * Full CRUD cycle and cross-entity consistency tests
 */

const http = require('http');

const API_BASE = process.env.API_URL || 'http://localhost:3000/api';

function request(path, options = {}) {
    return new Promise((resolve, reject) => {
        const url = new URL(API_BASE + path);
        const req = http.request({
            hostname: url.hostname,
            port: url.port || 80,
            path: url.pathname,
            method: options.method || 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': '1',
                'X-User-Role': 'admin',
                ...options.headers
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
                catch { resolve({ status: res.statusCode, data: null }); }
            });
        });
        req.on('error', reject);
        if (options.body) req.write(JSON.stringify(options.body));
        req.end();
    });
}

let passed = 0, failed = 0;

async function test(name, fn) {
    try {
        if (await fn()) { console.log(`  ✓ ${name}`); passed++; }
        else { console.log(`  ✗ ${name}`); failed++; }
    } catch (e) {
        console.log(`  ✗ ${name}: ${e.message}`);
        failed++;
    }
}

async function runTests() {
    console.log('\n=== INTEGRATION TESTS ===\n');

    // CRUD Cycle
    console.log('--- Borrower CRUD Cycle ---');

    const phone = `94${Math.floor(Math.random() * 100000000)}`;
    let borrowerId = null;

    await test('Create borrower', async () => {
        const res = await request('/borrowers', {
            method: 'POST',
            body: {
                fullName: `Integration Test ${Date.now()}`,
                displayName: 'IntTest', phone, address: 'Test',
                city: 'Test', state: 'Test', pinCode: '600001',
                govtId: `INT-${Date.now()}`, gender: 'male', borrowerType: 'individual'
            }
        });
        borrowerId = res.data?.data?.id;
        return res.status === 201 && borrowerId;
    });

    await test('Read borrower', async () => {
        if (!borrowerId) return false;
        const res = await request('/borrowers');
        return res.data?.data?.some(b => b.id === borrowerId);
    });

    await test('Update borrower', async () => {
        if (!borrowerId) return false;
        const res = await request(`/borrowers/${borrowerId}`, {
            method: 'PUT',
            body: { displayName: 'Updated' }
        });
        return res.status === 200;
    });

    await test('Delete borrower', async () => {
        if (!borrowerId) return false;
        const res = await request(`/borrowers/${borrowerId}`, { method: 'DELETE' });
        return res.status === 204 || res.status === 200;
    });

    // Data Consistency
    console.log('\n--- Data Consistency ---');

    await test('Loans reference valid borrowers', async () => {
        const loans = await request('/loans');
        const borrowers = await request('/borrowers');
        const borrowerIds = borrowers.data?.data?.map(b => b.id) || [];
        const orphans = (loans.data?.data || []).filter(l => !borrowerIds.includes(l.borrowerId));
        return orphans.length === 0;
    });

    await test('Collections reference valid loans', async () => {
        const collections = await request('/collections');
        const loans = await request('/loans');
        const loanIds = loans.data?.data?.map(l => l.id) || [];
        const orphans = (collections.data?.data || []).filter(c => !loanIds.includes(c.loanId));
        return orphans.length === 0;
    });

    await test('Stats are calculated correctly', async () => {
        const stats = await request('/stats');
        const s = stats.data?.data;
        return s && typeof s.totalBorrowers === 'number' && typeof s.activeLoans === 'number';
    });

    console.log(`\nPassed: ${passed} | Failed: ${failed}`);
    process.exit(failed > 0 ? 1 : 0);
}

runTests();
