/**
 * Database Connectivity Tests
 * Tests database connection and table accessibility via API
 */

const http = require('http');

const API_BASE = process.env.API_URL || 'http://localhost:3000/api';

function makeRequest(path) {
    return new Promise((resolve, reject) => {
        const url = new URL(API_BASE + path);
        http.get({
            hostname: url.hostname,
            port: url.port || 80,
            path: url.pathname,
            headers: { 'X-User-Id': '1', 'X-User-Role': 'admin' }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(data) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: null });
                }
            });
        }).on('error', reject);
    });
}

const tables = [
    { endpoint: '/health', name: 'Database Connection', check: d => d.data?.database === 'connected' },
    { endpoint: '/borrowers', name: 'Borrowers Table' },
    { endpoint: '/loans', name: 'Loans Table' },
    { endpoint: '/collections', name: 'Collections Table' },
    { endpoint: '/staff', name: 'Staff Table' },
    { endpoint: '/loan-types', name: 'Loan Types Table' },
    { endpoint: '/repayment-methods', name: 'Repayment Methods Table' },
    { endpoint: '/audit-logs', name: 'Audit Logs Table' }
];

async function runTests() {
    console.log('\n=== DATABASE TESTS ===\n');

    let passed = 0, failed = 0;

    for (const table of tables) {
        try {
            const res = await makeRequest(table.endpoint);
            const success = table.check ? table.check(res.data) : res.status === 200;

            if (success) {
                console.log(`  ✓ ${table.name}`);
                passed++;
            } else {
                console.log(`  ✗ ${table.name}`);
                failed++;
            }
        } catch (err) {
            console.log(`  ✗ ${table.name}: ${err.message}`);
            failed++;
        }
    }

    console.log(`\nPassed: ${passed} | Failed: ${failed}`);
    process.exit(failed > 0 ? 1 : 0);
}

runTests();
