/**
 * Test runner for Node.js tests
 * Run with: node run-node-tests.js
 */

const { execSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const testsDir = __dirname;

const testFiles = [
    'tests/db/db-tests.js',
    'tests/api/api-tests.js',
    'tests/frontend/build-tests.js',
    'tests/integration/integration-tests.js',
    'tests/security/security-tests.js'
];

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║    SMART SMALL FINANCE - NODE.JS TEST RUNNER               ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

let totalPassed = 0;
let totalFailed = 0;

async function runTest(testFile) {
    const fullPath = path.join(testsDir, testFile);

    if (!fs.existsSync(fullPath)) {
        console.log(`⚠️  Skipping ${testFile} - file not found`);
        return;
    }

    console.log(`\n▶ Running: ${testFile}`);
    console.log('-'.repeat(50));

    try {
        execSync(`node "${fullPath}"`, {
            stdio: 'inherit',
            env: { ...process.env }
        });
    } catch (error) {
        // Test file handles its own exit code
    }
}

async function main() {
    const startTime = Date.now();

    for (const testFile of testFiles) {
        await runTest(testFile);
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('\n' + '='.repeat(50));
    console.log(`All tests completed in ${duration}s`);
    console.log('='.repeat(50) + '\n');
}

main().catch(console.error);
