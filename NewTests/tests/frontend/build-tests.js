/**
 * Frontend Build Verification Tests
 * Verifies the frontend build output is complete and valid
 */

const fs = require('fs');
const path = require('path');

// Get project root relative to this script
const scriptDir = __dirname;
const projectRoot = path.resolve(scriptDir, '..', '..', '..');
const distPath = path.join(projectRoot, 'dist');

let passed = 0, failed = 0;

function test(name, condition) {
    if (condition) {
        console.log(`  ✓ ${name}`);
        passed++;
    } else {
        console.log(`  ✗ ${name}`);
        failed++;
    }
}

console.log('\n=== FRONTEND BUILD TESTS ===\n');
console.log(`Project Root: ${projectRoot}`);
console.log(`Dist Path: ${distPath}\n`);

// Test 1: Dist folder exists
test('Build output directory exists', fs.existsSync(distPath));

if (!fs.existsSync(distPath)) {
    console.log('\n⚠️  No build found. Run "npm run build" first.\n');
    process.exit(1);
}

// Test 2: index.html exists
const indexPath = path.join(distPath, 'index.html');
test('index.html present', fs.existsSync(indexPath));

// Test 3: Assets folder exists
const assetsPath = path.join(distPath, 'assets');
test('Assets folder present', fs.existsSync(assetsPath));

if (fs.existsSync(assetsPath)) {
    // Test 4: JavaScript bundles
    const jsFiles = fs.readdirSync(assetsPath).filter(f => f.endsWith('.js'));
    test(`JavaScript bundles present (${jsFiles.length} files)`, jsFiles.length > 0);

    // Test 5: CSS bundles
    const cssFiles = fs.readdirSync(assetsPath).filter(f => f.endsWith('.css'));
    test(`CSS bundles present (${cssFiles.length} files)`, cssFiles.length > 0);
}

// Test 6: Check index.html content
if (fs.existsSync(indexPath)) {
    const indexContent = fs.readFileSync(indexPath, 'utf8');

    test('Script tags in index.html', indexContent.includes('<script'));
    test('Title tag present', /<title>.*<\/title>/.test(indexContent));
    test('Root div present', indexContent.includes('id="root"'));
}

// Test 7: Check for TypeScript config
const tsConfigPath = path.join(projectRoot, 'tsconfig.json');
test('TypeScript config present', fs.existsSync(tsConfigPath));

// Test 8: Check package.json
const packagePath = path.join(projectRoot, 'package.json');
test('package.json present', fs.existsSync(packagePath));

if (fs.existsSync(packagePath)) {
    const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    test('Build script defined', !!pkg.scripts?.build);
    test('Dev script defined', !!pkg.scripts?.dev);
}

// Summary
console.log(`\n${'='.repeat(40)}`);
console.log(`Passed: ${passed} | Failed: ${failed}`);
console.log(`${'='.repeat(40)}\n`);

process.exit(failed > 0 ? 1 : 0);
