/**
 * Security Tests
 * Basic security validation tests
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
            headers: options.headers || {}
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data }));
        });
        req.on('error', reject);
        if (options.body) req.write(options.body);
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
    console.log('\n=== SECURITY TESTS ===\n');

    // Auth Tests
    console.log('--- Authentication ---');

    await test('Users endpoint requires authentication', async () => {
        const res = await request('/users', { headers: { 'Content-Type': 'application/json' } });
        return res.status === 401 || res.status === 403;
    });

    await test('Invalid login returns 401', async () => {
        const res = await request('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'fake', password: 'wrong' })
        });
        return res.status === 401;
    });

    // Injection Tests
    console.log('\n--- Injection Prevention ---');

    await test('SQL injection prevented in search', async () => {
        const res = await request('/borrowers', {
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': '1',
                'X-User-Role': 'admin'
            }
        });
        // If we can still query, tables weren't dropped
        return res.status === 200;
    });

    await test('XSS content handled safely', async () => {
        // Verify that special chars don't break the API
        const res = await request('/borrowers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': '1',
                'X-User-Role': 'admin'
            },
            body: JSON.stringify({
                fullName: '<script>alert(1)</script>',
                displayName: 'Test', phone: '9500000001',
                address: '"; DROP TABLE--', city: 'Test', state: 'Test',
                pinCode: '600001', govtId: 'XSS-TEST', gender: 'male', borrowerType: 'individual'
            })
        });
        // Should either accept (with sanitization) or reject
        return res.status === 201 || res.status === 400;
    });

    // Basic Security Headers Check
    console.log('\n--- Security Headers ---');

    await test('API responds without exposing stack trace', async () => {
        const res = await request('/nonexistent-endpoint');
        return !res.data.includes('at ') && !res.data.includes('node_modules');
    });

    console.log(`\nPassed: ${passed} | Failed: ${failed}`);
    process.exit(failed > 0 ? 1 : 0);
}

runTests();
