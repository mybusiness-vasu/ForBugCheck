# API Test Runner Script
# This script runs the complete test suite against the running API server

Write-Host "🚀 Microfinance Test Suite" -ForegroundColor Cyan
Write-Host "===========================`n" -ForegroundColor Cyan

# Check if server is running
Write-Host "Checking if API server is running..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/borrowers" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✓ API server is running`n" -ForegroundColor Green
} catch {
    Write-Host "✗ API server is not running!" -ForegroundColor Red
    Write-Host "Please start the container with: docker-compose up -d`n" -ForegroundColor Yellow
    exit 1
}

# Run Unit Tests
Write-Host "`n📦 Running Unit Tests..." -ForegroundColor Cyan
Write-Host "------------------------" -ForegroundColor Cyan
Write-Host "`n[1/4] EMI Calculator Tests" -ForegroundColor Yellow
node tests/unit/backend/emi-calculator.test.js

Write-Host "`n[2/4] Validation Tests" -ForegroundColor Yellow
node tests/unit/backend/validation.test.js

# Run Integration Tests  
Write-Host "`n📦 Running Integration Tests..." -ForegroundColor Cyan
Write-Host "-------------------------------" -ForegroundColor Cyan
Write-Host "`n[3/4] Schema Validation Tests" -ForegroundColor Yellow
node tests/integration/schema-validation.test.js

# Run E2E Tests
Write-Host "`n📦 Running E2E Tests..." -ForegroundColor Cyan
Write-Host "-----------------------" -ForegroundColor Cyan
Write-Host "`n[4/4] Complete Workflow Tests" -ForegroundColor Yellow
node tests/e2e/complete-workflows.test.js

Write-Host "`n✓ All test suites complete!" -ForegroundColor Green
