
# Smart Small Finance - Modular Test Suite Runner
# Usage: .\run-gemini-tests.ps1 [-ApiBaseUrl "http://localhost:8080/api"]

param (
    [string]$ApiBaseUrl = "http://localhost:8080/api",
    [string]$AdminUsername = "admin",
    [string]$AdminPassword = "admin123"
)

# 1. Import Modules
$PSScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Import-Module "$PSScriptRoot\modules\ApiHelpers.psm1" -Force
Import-Module "$PSScriptRoot\modules\TestHelpers.psm1" -Force
Import-Module "$PSScriptRoot\modules\ReportHelpers.psm1" -Force

# 2. Source Scenarios
. "$PSScriptRoot\scenarios\01_Authentication.ps1"
. "$PSScriptRoot\scenarios\02_CascadingLogic.ps1"
. "$PSScriptRoot\scenarios\03_Security.ps1"
. "$PSScriptRoot\scenarios\04_FrontendChecks.ps1"
. "$PSScriptRoot\scenarios\05_DataIntegrity.ps1"

# 3. Initialize State
$script:AllResults = @()
$script:StartTime = Get-Date

Write-Header "Starting Gemini Test Suite (Modular)"
Write-Info "Target: $ApiBaseUrl"

# Pre-flight: Wait for API to be ready
Write-Info "Waiting for API to be available..."
$maxRetries = 10
$retryCount = 0
$apiReady = $false

while ($retryCount -lt $maxRetries) {
    try {
        $health = Invoke-RestMethod -Uri "$ApiBaseUrl/health" -Method Get -ErrorAction Stop
        if ($health.status -eq "ok" -or $health.success -eq $true) {
            $apiReady = $true
            Write-Success "API is Ready!"
            break
        }
    } catch {
        Write-Host "." -NoNewline
    }
    Start-Sleep -Seconds 3
    $retryCount++
}
Write-Host "" # Newline

if (-not $apiReady) {
    Write-Info "Warning: API health check failed or timed out. Attempting to proceed anyway..."
}

try {
    # ---------------------------------------------------------
    # Scenario 4: Frontend Static Analysis (No Auth Required)
    # ---------------------------------------------------------
    $feResults = Test-FrontendChecks
    if ($feResults) { $script:AllResults += $feResults }

    # ---------------------------------------------------------
    # Scenario 1: Authentication
    # ---------------------------------------------------------
    $auth = Test-Authentication -ApiBaseUrl $ApiBaseUrl -AdminUsername $AdminUsername -AdminPassword $AdminPassword
    if ($auth.Result) { $script:AllResults += $auth.Result }

    if ($auth.Success) {
        # ---------------------------------------------------------
        # Scenario 2: Cascading Logic
        # ---------------------------------------------------------
        $cascadingData = Test-CascadingLogic -ApiBaseUrl $ApiBaseUrl -AuthHeader $auth.AuthHeader
        if ($cascadingData.Results) { $script:AllResults += $cascadingData.Results }

        # ---------------------------------------------------------
        # Scenario 3: Security Checks
        # ---------------------------------------------------------
        $secResults = Test-Security -ApiBaseUrl $ApiBaseUrl -AuthHeader $auth.AuthHeader `
                                    -BorrowerId $cascadingData.BorrowerId `
                                    -LoanId $cascadingData.LoanId
        if ($secResults) { $script:AllResults += $secResults }

        # ---------------------------------------------------------
        # Scenario 5: Data Integrity (Validation Cracks)
        # ---------------------------------------------------------
        $integrityResults = Test-DataIntegrity -ApiBaseUrl $ApiBaseUrl -AuthHeader $auth.AuthHeader
        if ($integrityResults) { $script:AllResults += $integrityResults }
    }

} catch {
    Write-ErrorMsg "Unexpected Script Error: $($_.ToString())"
    Write-Host $_.ScriptStackTrace
}

# 4. Generate Report
$endTime = Get-Date
$duration = $endTime - $script:StartTime
$passed = 0
$failed = 0
foreach ($r in $script:AllResults) {
    if ($r.Status -eq "PASS") { $passed++ }
    if ($r.Status -eq "FAIL") { $failed++ }
}
$total = $script:AllResults.Count

$reportDir = Join-Path $PSScriptRoot "results"
$timestamp = $endTime.ToString("yyyy-MM-dd_HH-mm-ss")
$reportFile = Join-Path $reportDir "Gemini_Report_$timestamp.html"

if (-not (Test-Path $reportDir)) { New-Item -ItemType Directory -Path $reportDir | Out-Null }

New-HtmlReport -FilePath $reportFile `
               -Results $script:AllResults `
               -Total $total `
               -Passed $passed `
               -Failed $failed `
               -Duration $duration `
               -GeneratedAt $endTime

Write-Header "Summary"
Write-Info "Total: $total | Passed: $passed | Failed: $failed"
Write-Info "Report generated: $reportFile"

if ($failed -gt 0) { exit 1 }
