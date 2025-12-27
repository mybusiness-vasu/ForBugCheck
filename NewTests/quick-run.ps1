<#
.SYNOPSIS
    Quick launcher script to run all tests at once
.DESCRIPTION
    This script starts the backend server if not running, waits for it to be ready,
    and then runs the complete test suite.
.EXAMPLE
    .\quick-run.ps1
    .\quick-run.ps1 -SkipServerCheck
#>

param(
    [switch]$SkipServerCheck,
    [switch]$GenerateReport,
    [string]$ApiUrl = "http://localhost:3000/api"
)

$ErrorActionPreference = "Continue"
$TestsRoot = $PSScriptRoot

Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║      SMART SMALL FINANCE - QUICK TEST LAUNCHER             ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check if server is running
if (-not $SkipServerCheck) {
    Write-Host "Checking API server..." -ForegroundColor Yellow
    
    $maxRetries = 5
    $retryCount = 0
    $serverReady = $false
    
    while ($retryCount -lt $maxRetries -and -not $serverReady) {
        try {
            $response = Invoke-RestMethod -Uri "$ApiUrl/health" -TimeoutSec 5 -ErrorAction Stop
            if ($response.success) {
                Write-Host "  ✓ API Server is running" -ForegroundColor Green
                $serverReady = $true
            }
        }
        catch {
            $retryCount++
            if ($retryCount -lt $maxRetries) {
                Write-Host "  Server not ready, retrying in 3 seconds... ($retryCount/$maxRetries)" -ForegroundColor Yellow
                Start-Sleep -Seconds 3
            }
        }
    }
    
    if (-not $serverReady) {
        Write-Host ""
        Write-Host "  ⚠️  API Server is not responding at $ApiUrl" -ForegroundColor Red
        Write-Host "  Please ensure the backend is running: npm run server" -ForegroundColor Yellow
        Write-Host ""
        exit 1
    }
}

# Run the main test suite
Write-Host ""
Write-Host "Running comprehensive test suite..." -ForegroundColor Cyan
Write-Host ""

$testScript = Join-Path $TestsRoot "run-all-tests.ps1"

if (Test-Path $testScript) {
    $args = @()
    if ($GenerateReport) { $args += "-GenerateReport" }
    $args += "-ApiBaseUrl"
    $args += $ApiUrl
    
    & $testScript @args
    $exitCode = $LASTEXITCODE
} else {
    Write-Host "Error: Test script not found at $testScript" -ForegroundColor Red
    exit 1
}

exit $exitCode
