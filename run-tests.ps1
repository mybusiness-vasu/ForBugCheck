# Test Runner Script
# Usage: .\run-tests.ps1 [test-type]
# Examples:
#   .\run-tests.ps1           # Run all tests
#   .\run-tests.ps1 backend   # Run backend tests only
#   .\run-tests.ps1 frontend  # Run frontend tests only
#   .\run-tests.ps1 e2e       # Run e2e tests only
#   .\run-tests.ps1 unit      # Run backend unit tests only (no server needed)
#   .\run-tests.ps1 api       # Run backend API tests only

param(
    [Parameter(Position=0)]
    [ValidateSet("all", "backend", "frontend", "e2e", "unit", "api")]
    [string]$TestType = "all"
)

Write-Host "`n🧪 Microfinance Test Suite" -ForegroundColor Cyan
Write-Host "==========================`n" -ForegroundColor Cyan

function Test-ServerRunning {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8080/api/borrowers" -Method GET -TimeoutSec 5 -ErrorAction Stop
        return $true
    } catch {
        return $false
    }
}

function Run-BackendUnitTests {
    Write-Host "`n📦 BACKEND UNIT TESTS" -ForegroundColor Yellow
    Write-Host "=====================" -ForegroundColor Yellow
    Write-Host "(No server required - tests pure logic)`n" -ForegroundColor DarkGray
    
    Write-Host "[1] EMI Calculator Tests" -ForegroundColor White
    node tests/backend/unit/emi-calculator.test.js
    
    Write-Host "`n[2] Validation Tests" -ForegroundColor White
    node tests/backend/unit/validation.test.js
}

function Run-BackendApiTests {
    Write-Host "`n📦 BACKEND API TESTS" -ForegroundColor Yellow
    Write-Host "====================" -ForegroundColor Yellow
    Write-Host "(Requires running server)`n" -ForegroundColor DarkGray
    
    if (-not (Test-ServerRunning)) {
        Write-Host "⚠️  Server not running! Start with: docker-compose up -d" -ForegroundColor Red
        return $false
    }
    Write-Host "✓ Server is running`n" -ForegroundColor Green
    
    Write-Host "[1] Comprehensive API Tests" -ForegroundColor White
    node tests/backend/integration/comprehensive-api-tests.js
    
    if (Test-Path "tests/backend/integration/schema-validation.test.js") {
        Write-Host "`n[2] Schema Validation Tests" -ForegroundColor White
        node tests/backend/integration/schema-validation.test.js
    }
    return $true
}

function Run-FrontendTests {
    Write-Host "`n📦 FRONTEND TESTS" -ForegroundColor Yellow
    Write-Host "=================" -ForegroundColor Yellow
    Write-Host "(Component and UI tests)`n" -ForegroundColor DarkGray
    
    $unitTests = Get-ChildItem -Path "tests/frontend/unit" -Filter "*.js" -ErrorAction SilentlyContinue
    $integrationTests = Get-ChildItem -Path "tests/frontend/integration" -Filter "*.js" -ErrorAction SilentlyContinue
    
    if ($unitTests) {
        Write-Host "Unit Tests:" -ForegroundColor White
        foreach ($test in $unitTests) {
            Write-Host "  Running $($test.Name)..." -ForegroundColor DarkGray
            node $test.FullName
        }
    }
    
    if ($integrationTests) {
        Write-Host "Integration Tests:" -ForegroundColor White
        foreach ($test in $integrationTests) {
            Write-Host "  Running $($test.Name)..." -ForegroundColor DarkGray
            node $test.FullName
        }
    }
    
    if (-not $unitTests -and -not $integrationTests) {
        Write-Host "ℹ️  No frontend tests configured yet" -ForegroundColor DarkGray
        Write-Host "   Add tests to tests/frontend/unit/ or tests/frontend/integration/`n" -ForegroundColor DarkGray
    }
}

function Run-E2ETests {
    Write-Host "`n📦 E2E TESTS (Full Stack)" -ForegroundColor Yellow
    Write-Host "=========================" -ForegroundColor Yellow
    Write-Host "(Tests complete user workflows)`n" -ForegroundColor DarkGray
    
    if (-not (Test-ServerRunning)) {
        Write-Host "⚠️  Server not running! Start with: docker-compose up -d" -ForegroundColor Red
        return $false
    }
    Write-Host "✓ Server is running`n" -ForegroundColor Green
    
    Write-Host "[1] Complete Workflow Tests" -ForegroundColor White
    node tests/e2e/complete-workflows.test.js
    return $true
}

# Main execution
Write-Host "Test type: $TestType`n" -ForegroundColor DarkGray

switch ($TestType) {
    "all" {
        Run-BackendUnitTests
        Run-BackendApiTests
        Run-FrontendTests
        Run-E2ETests
    }
    "backend" {
        Run-BackendUnitTests
        Run-BackendApiTests
    }
    "frontend" {
        Run-FrontendTests
    }
    "e2e" {
        Run-E2ETests
    }
    "unit" {
        Run-BackendUnitTests
    }
    "api" {
        Run-BackendApiTests
    }
}

Write-Host "`n✅ Test run complete!" -ForegroundColor Green
Write-Host "====================`n" -ForegroundColor Green
