# Microfinance Application Test Runner
# Run all tests: .\run-all-tests.ps1

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "        MICROFINANCE APPLICATION - COMPREHENSIVE TEST SUITE    " -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$startTime = Get-Date
$API_URL = if ($env:API_URL) { $env:API_URL } else { "http://localhost:8080/api" }

Write-Host "Test Configuration:" -ForegroundColor Yellow
Write-Host "  API URL: $API_URL"
Write-Host "  Node Version: $(node --version)"
Write-Host ""

# Check if API is accessible
Write-Host "Checking API connectivity..." -ForegroundColor Yellow
$response = Invoke-WebRequest -Uri "$API_URL/stats" -Method GET -TimeoutSec 5 -UseBasicParsing -ErrorAction SilentlyContinue
if ($response.StatusCode -eq 200) {
    Write-Host "  API is accessible" -ForegroundColor Green
} else {
    Write-Host "  API is not accessible at $API_URL" -ForegroundColor Red
    Write-Host "  Please ensure the server is running (docker-compose up -d)" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                      RUNNING TEST SUITES                       " -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan

# Test Suite 1: Unit Tests - EMI Calculator
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host " TEST SUITE 1: EMI Calculator Unit Tests" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
node tests/unit/backend/emi-calculator.test.js

# Test Suite 2: Unit Tests - Validation
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host " TEST SUITE 2: Validation Unit Tests" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
node tests/unit/backend/validation.test.js

# Test Suite 3: API Integration Tests
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host " TEST SUITE 3: API Integration Tests" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
node tests/integration/api/comprehensive-api-tests.js

# Test Suite 4: Authentication Tests
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host " TEST SUITE 4: Authentication Tests" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
node tests/integration/auth.test.js

# Test Suite 5: End-to-End Workflow Tests
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
Write-Host " TEST SUITE 5: End-to-End Workflow Tests" -ForegroundColor Magenta
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor DarkGray
node tests/e2e/complete-workflows.test.js

# Summary
$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                     ALL TESTS COMPLETED                        " -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
$roundedDuration = [math]::Round($duration, 2)
Write-Host "  Total Duration: $roundedDuration seconds" -ForegroundColor Yellow
Write-Host ""
