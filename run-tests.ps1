# API Test Runner Script
# This script runs the test suite against the running API server

Write-Host "🚀 API Endpoint Test Suite" -ForegroundColor Cyan
Write-Host "==========================`n" -ForegroundColor Cyan

# Check if server is running
Write-Host "Checking if API server is running..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/borrowers" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✓ API server is running`n" -ForegroundColor Green
} catch {
    Write-Host "✗ API server is not running!" -ForegroundColor Red
    Write-Host "Please start the server with: npm run dev`n" -ForegroundColor Yellow
    exit 1
}

# Run the test suite
Write-Host "Running test suite...`n" -ForegroundColor Cyan
node test-api-endpoints.js

Write-Host "`n✓ Test run complete!" -ForegroundColor Green
