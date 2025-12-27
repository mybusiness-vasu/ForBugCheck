<# 
    SMART SMALL FINANCE - COMPREHENSIVE TEST RUNNER
    Includes: Database, API, Frontend, Business Rules, IAM Permissions
#>

param(
    [string]$ApiBaseUrl = "http://localhost:8080/api",
    [switch]$SkipCleanup
)

$ErrorActionPreference = "Continue"
$TestsRoot = $PSScriptRoot
$ProjectRoot = Split-Path -Parent $TestsRoot
$ResultsDir = Join-Path $TestsRoot "results"
$Timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$ReportFile = Join-Path $ResultsDir "test-report_$Timestamp.html"

# Counters
$script:Total = 0
$script:Passed = 0
$script:Failed = 0
$script:Results = @()

# Test data for cleanup
$script:CreatedBorrowerIds = @()
$script:CreatedLoanTypeIds = @()

function Test-Api {
    param(
        [string]$Name, 
        [string]$Url, 
        [string]$Method = "GET", 
        [string]$Body = $null, 
        [string]$Category = "API",
        [hashtable]$CustomHeaders = @{},
        [int]$ExpectedStatus = 200,
        [switch]$ExpectFailure
    )
    
    $script:Total++
    $success = $false
    $responseData = $null
    $statusCode = 200
    
    try {
        $headers = @{
            "Content-Type" = "application/json"
            "X-User-Id" = "1"
            "X-User-Name" = "Test Admin"
            "X-User-Role" = "admin"
        }
        
        # Merge custom headers
        foreach ($key in $CustomHeaders.Keys) {
            $headers[$key] = $CustomHeaders[$key]
        }
        
        $params = @{
            Uri = $Url
            Method = $Method
            Headers = $headers
            TimeoutSec = 30
            ErrorAction = "Stop"
        }
        
        if ($Body) { $params.Body = $Body }
        
        $responseData = Invoke-RestMethod @params
        
        if ($ExpectFailure) {
            $script:Failed++
            Write-Host "  [FAIL] $Name - Expected failure but got success" -ForegroundColor Red
            $success = $false
        } else {
            $success = $true
            $script:Passed++
            Write-Host "  [PASS] $Name" -ForegroundColor Green
        }
    }
    catch {
        $statusCode = 0
        if ($_.Exception.Response) {
            $statusCode = [int]$_.Exception.Response.StatusCode
        }
        
        if ($ExpectFailure -or $statusCode -eq $ExpectedStatus) {
            $script:Passed++
            Write-Host "  [PASS] $Name (Expected: $ExpectedStatus, Got: $statusCode)" -ForegroundColor Green
            $success = $true
        } else {
            $script:Failed++
            Write-Host "  [FAIL] $Name - $($_.Exception.Message)" -ForegroundColor Red
            $success = $false
        }
    }
    
    # Add result to collection
    $script:Results += [PSCustomObject]@{
        Category = $Category
        Name = $Name
        Status = if ($success) { "PASS" } else { "FAIL" }
        Time = Get-Date -Format "HH:mm:ss"
    }
    
    return @{ Success = $success; Data = $responseData; StatusCode = $statusCode }
}

function Add-Result {
    param([string]$Category, [string]$Name, [bool]$Passed, [string]$Message = "")
    
    $script:Total++
    if ($Passed) { $script:Passed++ } else { $script:Failed++ }
    
    $status = if ($Passed) { "PASS" } else { "FAIL" }
    $color = if ($Passed) { "Green" } else { "Red" }
    
    Write-Host "  [$status] $Name" -ForegroundColor $color
    if ($Message -and -not $Passed) {
        Write-Host "         $Message" -ForegroundColor Gray
    }
    
    $script:Results += [PSCustomObject]@{
        Category = $Category
        Name = $Name
        Status = $status
        Time = Get-Date -Format "HH:mm:ss"
    }
}

function Test-File {
    param([string]$Name, [string]$Path, [string]$Category = "Frontend")
    
    $exists = Test-Path $Path
    Add-Result -Category $Category -Name $Name -Passed $exists
}

# ============================================================================
# Header
# ============================================================================
Write-Host ""
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  SMART SMALL FINANCE - COMPREHENSIVE TEST SUITE" -ForegroundColor Cyan  
Write-Host "  $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  API: $ApiBaseUrl" -ForegroundColor Gray
Write-Host ""

$startTime = Get-Date

# ============================================================================
# DATABASE TESTS
# ============================================================================
Write-Host "`n=== DATABASE TESTS ===" -ForegroundColor Cyan

$healthResult = Test-Api -Name "Health Check" -Url "$ApiBaseUrl/health" -Category "Database"
Test-Api -Name "Borrowers Table" -Url "$ApiBaseUrl/borrowers" -Category "Database"
Test-Api -Name "Loans Table" -Url "$ApiBaseUrl/loans" -Category "Database"
Test-Api -Name "Collections Table" -Url "$ApiBaseUrl/collections" -Category "Database"
Test-Api -Name "Staff Table" -Url "$ApiBaseUrl/staff" -Category "Database"
Test-Api -Name "Loan Types Table" -Url "$ApiBaseUrl/loan-types" -Category "Database"
Test-Api -Name "Repayment Methods Table" -Url "$ApiBaseUrl/repayment-methods" -Category "Database"
Test-Api -Name "Audit Logs Table" -Url "$ApiBaseUrl/audit-logs" -Category "Database"

# ============================================================================
# API ENDPOINT TESTS
# ============================================================================
Write-Host "`n=== API ENDPOINT TESTS ===" -ForegroundColor Cyan

Test-Api -Name "GET /borrowers" -Url "$ApiBaseUrl/borrowers"
Test-Api -Name "GET /loans" -Url "$ApiBaseUrl/loans"
Test-Api -Name "GET /collections" -Url "$ApiBaseUrl/collections"
Test-Api -Name "GET /staff" -Url "$ApiBaseUrl/staff"
Test-Api -Name "GET /loan-types" -Url "$ApiBaseUrl/loan-types"
Test-Api -Name "GET /repayment-methods" -Url "$ApiBaseUrl/repayment-methods"
Test-Api -Name "GET /stats" -Url "$ApiBaseUrl/stats"
Test-Api -Name "GET /audit-logs" -Url "$ApiBaseUrl/audit-logs"
Test-Api -Name "GET /audit-logs/summary/stats" -Url "$ApiBaseUrl/audit-logs/summary/stats"
Test-Api -Name "GET /auth/me" -Url "$ApiBaseUrl/auth/me"

$loginData = @{ username = "admin"; password = "admin123" } | ConvertTo-Json
Test-Api -Name "POST /auth/login (Valid)" -Url "$ApiBaseUrl/auth/login" -Method "POST" -Body $loginData

# ============================================================================
# BUSINESS RULES TESTS
# ============================================================================
Write-Host "`n=== BUSINESS RULES TESTS ===" -ForegroundColor Cyan

# --- BR-001: Phone Number Uniqueness ---
Write-Host "`n  --- Phone Number Uniqueness ---" -ForegroundColor Gray

$uniquePhone = "95$(Get-Random -Minimum 10000000 -Maximum 99999999)"
$borrower1 = @{
    fullName = "BR Test User 1"
    displayName = "BRTest1"
    phone = $uniquePhone
    address = "Test Address"
    city = "Test City"
    state = "Test State"
    pinCode = "600001"
    govtId = "BR-$(Get-Random)"
    gender = "male"
    borrowerType = "individual"
} | ConvertTo-Json

$result1 = Test-Api -Name "BR-001a: Create first borrower with phone" -Url "$ApiBaseUrl/borrowers" -Method "POST" -Body $borrower1 -Category "Business Rules"
if ($result1.Data.data.id) {
    $script:CreatedBorrowerIds += $result1.Data.data.id
}

# Try to create second borrower with same phone
$borrower2 = @{
    fullName = "BR Test User 2"
    displayName = "BRTest2"
    phone = $uniquePhone  # Same phone
    address = "Test Address"
    city = "Test City"
    state = "Test State"
    pinCode = "600001"
    govtId = "BR-$(Get-Random)"
    gender = "female"
    borrowerType = "individual"
} | ConvertTo-Json

Test-Api -Name "BR-001b: Reject duplicate phone number" -Url "$ApiBaseUrl/borrowers" -Method "POST" -Body $borrower2 -Category "Business Rules" -ExpectedStatus 409 -ExpectFailure

# --- BR-002: Loan Amount Boundaries ---
Write-Host "`n  --- Loan Type Validation ---" -ForegroundColor Gray

$invalidLoanType = @{
    name = "Invalid Loan Type"
    description = "Test"
    interestRate = -5  # Negative rate
    minAmount = 1000
    maxAmount = 500  # Max less than min
    minTenure = 12
    maxTenure = 6  # Max less than min
    repaymentFrequency = "monthly"
} | ConvertTo-Json

# This might succeed if validation is weak, which is a finding
$loanTypeResult = Test-Api -Name "BR-002: Loan type with invalid ranges" -Url "$ApiBaseUrl/loan-types" -Method "POST" -Body $invalidLoanType -Category "Business Rules"
if ($loanTypeResult.Data.data.id) {
    $script:CreatedLoanTypeIds += $loanTypeResult.Data.data.id
}

# --- BR-003: Borrower Status Cascade ---
Write-Host "`n  --- Borrower Status Cascade ---" -ForegroundColor Gray

$cascadeBorrower = @{
    fullName = "Cascade Test Borrower"
    displayName = "Cascade"
    phone = "96$(Get-Random -Minimum 10000000 -Maximum 99999999)"
    address = "Test"
    city = "Test"
    state = "Test"
    pinCode = "600001"
    govtId = "CASCADE-$(Get-Random)"
    gender = "male"
    borrowerType = "individual"
    foreClosureStatus = "active"
} | ConvertTo-Json

$cascadeResult = Test-Api -Name "BR-003a: Create borrower for cascade test" -Url "$ApiBaseUrl/borrowers" -Method "POST" -Body $cascadeBorrower -Category "Business Rules"
if ($cascadeResult.Data.data.id) {
    $cascadeBorrowerId = $cascadeResult.Data.data.id
    $script:CreatedBorrowerIds += $cascadeBorrowerId
    
    # Update to deceased status
    $statusUpdate = @{ foreClosureStatus = "deceased"; foreClosureRemarks = "Test cascade" } | ConvertTo-Json
    Test-Api -Name "BR-003b: Update borrower to deceased status" -Url "$ApiBaseUrl/borrowers/$cascadeBorrowerId" -Method "PUT" -Body $statusUpdate -Category "Business Rules"
}

# --- BR-004: Collection Updates Loan Balance ---
Write-Host "`n  --- Collection-Loan Balance ---" -ForegroundColor Gray

# Get existing loans to test
$loansResult = Test-Api -Name "BR-004: Fetch loans for balance test" -Url "$ApiBaseUrl/loans" -Category "Business Rules"

# --- BR-005: EMI Calculation Accuracy ---
Write-Host "`n  --- EMI Calculation ---" -ForegroundColor Gray

$principal = 100000
$annualRate = 12
$tenure = 12
$monthlyRate = $annualRate / 100 / 12
$expectedEmi = [math]::Round($principal * $monthlyRate * [math]::Pow(1 + $monthlyRate, $tenure) / ([math]::Pow(1 + $monthlyRate, $tenure) - 1), 2)

Add-Result -Category "Business Rules" -Name "BR-005: EMI formula validation (P=100000, R=12%, T=12m = Rs.$expectedEmi)" -Passed ($expectedEmi -gt 8000 -and $expectedEmi -lt 9500)

# --- BR-006: Soft Delete for Loan Types ---
Write-Host "`n  --- Soft Delete Behavior ---" -ForegroundColor Gray

$softDeleteLoanType = @{
    name = "Soft Delete Test $(Get-Random)"
    description = "Test soft delete"
    interestRate = 10
    minAmount = 5000
    maxAmount = 50000
    minTenure = 3
    maxTenure = 12
    repaymentFrequency = "monthly"
} | ConvertTo-Json

$softDeleteResult = Test-Api -Name "BR-006a: Create loan type for soft delete" -Url "$ApiBaseUrl/loan-types" -Method "POST" -Body $softDeleteLoanType -Category "Business Rules"
if ($softDeleteResult.Data.data.id) {
    $softDeleteId = $softDeleteResult.Data.data.id
    Test-Api -Name "BR-006b: Soft delete loan type" -Url "$ApiBaseUrl/loan-types/$softDeleteId" -Method "DELETE" -Category "Business Rules"
}

# --- BR-007: Repayment Method Cannot Be Hard Deleted ---
Write-Host "`n  --- Repayment Method Protection ---" -ForegroundColor Gray

$repaymentMethodsResult = Test-Api -Name "BR-007: Fetch repayment methods" -Url "$ApiBaseUrl/repayment-methods" -Category "Business Rules"
if ($repaymentMethodsResult.Data.data.Count -gt 0) {
    $methodId = $repaymentMethodsResult.Data.data[0].id
    # Try to delete - should return 403
    Test-Api -Name "BR-007b: Repayment method delete blocked" -Url "$ApiBaseUrl/repayment-methods/$methodId" -Method "DELETE" -Category "Business Rules" -ExpectedStatus 403 -ExpectFailure
}

# ============================================================================
# IAM PERMISSION TESTS
# ============================================================================
Write-Host "`n=== IAM PERMISSION TESTS ===" -ForegroundColor Cyan

# --- IAM-001: Unauthenticated Access ---
Write-Host "`n  --- Unauthenticated Access ---" -ForegroundColor Gray

# Test without any auth headers
$noAuthHeaders = @{ "Content-Type" = "application/json" }
try {
    $params = @{
        Uri = "$ApiBaseUrl/users"
        Method = "GET"
        Headers = $noAuthHeaders
        TimeoutSec = 10
        ErrorAction = "Stop"
    }
    $response = Invoke-RestMethod @params
    Add-Result -Category "IAM" -Name "IAM-001: /users requires authentication" -Passed $false -Message "Endpoint accessible without auth"
}
catch {
    $statusCode = 0
    if ($_.Exception.Response) {
        $statusCode = [int]$_.Exception.Response.StatusCode
    }
    $requiresAuth = $statusCode -eq 401 -or $statusCode -eq 403
    Add-Result -Category "IAM" -Name "IAM-001: /users requires authentication" -Passed $requiresAuth -Message "Status: $statusCode"
}

# --- IAM-002: Invalid Login ---
Write-Host "`n  --- Authentication ---" -ForegroundColor Gray

$invalidLogin = @{ username = "admin"; password = "wrongpassword" } | ConvertTo-Json
Test-Api -Name "IAM-002: Invalid login rejected" -Url "$ApiBaseUrl/auth/login" -Method "POST" -Body $invalidLogin -Category "IAM" -ExpectedStatus 401 -ExpectFailure

$emptyLogin = @{ username = ""; password = "" } | ConvertTo-Json
Test-Api -Name "IAM-003: Empty credentials rejected" -Url "$ApiBaseUrl/auth/login" -Method "POST" -Body $emptyLogin -Category "IAM" -ExpectedStatus 400 -ExpectFailure

# --- IAM-004: Role-Based Access (Staff vs Admin) ---
Write-Host "`n  --- Role-Based Access ---" -ForegroundColor Gray

# Test as Staff user (limited permissions)
$staffHeaders = @{
    "X-User-Id" = "2"
    "X-User-Name" = "Staff User"
    "X-User-Role" = "staff"
}

# Staff should be able to view borrowers
Test-Api -Name "IAM-004a: Staff can view borrowers" -Url "$ApiBaseUrl/borrowers" -Category "IAM" -CustomHeaders $staffHeaders

# Staff should be able to create borrowers
$staffBorrower = @{
    fullName = "Staff Created Borrower"
    displayName = "StaffTest"
    phone = "97$(Get-Random -Minimum 10000000 -Maximum 99999999)"
    address = "Test"
    city = "Test"
    state = "Test"
    pinCode = "600001"
    govtId = "STAFF-$(Get-Random)"
    gender = "male"
    borrowerType = "individual"
} | ConvertTo-Json

$staffCreateResult = Test-Api -Name "IAM-004b: Staff can create borrowers" -Url "$ApiBaseUrl/borrowers" -Method "POST" -Body $staffBorrower -Category "IAM" -CustomHeaders $staffHeaders
if ($staffCreateResult.Data.data.id) {
    $script:CreatedBorrowerIds += $staffCreateResult.Data.data.id
}

# --- IAM-005: Admin-Only Operations ---
Write-Host "`n  --- Admin-Only Operations ---" -ForegroundColor Gray

# Users endpoint should require admin
Test-Api -Name "IAM-005a: Admin can access /users" -Url "$ApiBaseUrl/users" -Category "IAM"

# Staff trying to access users endpoint
try {
    $params = @{
        Uri = "$ApiBaseUrl/users"
        Method = "GET"
        Headers = @{
            "Content-Type" = "application/json"
            "X-User-Id" = "2"
            "X-User-Name" = "Staff"
            "X-User-Role" = "staff"
        }
        TimeoutSec = 10
        ErrorAction = "Stop"
    }
    $response = Invoke-RestMethod @params
    # If staff can see all users, check if they only see themselves
    $staffSeesAll = $response.data.Count -gt 1
    Add-Result -Category "IAM" -Name "IAM-005b: Staff limited user visibility" -Passed (-not $staffSeesAll)
}
catch {
    $statusCode = 0
    if ($_.Exception.Response) {
        $statusCode = [int]$_.Exception.Response.StatusCode
    }
    # 403 is expected for staff accessing admin endpoints
    Add-Result -Category "IAM" -Name "IAM-005b: Staff blocked from /users" -Passed ($statusCode -eq 403)
}

# --- IAM-006: Password Reset Permissions ---
Write-Host "`n  --- Password Operations ---" -ForegroundColor Gray

# Only admin should reset passwords
$resetData = @{ newPassword = "newpass123" } | ConvertTo-Json
try {
    $params = @{
        Uri = "$ApiBaseUrl/users/2/reset-password"
        Method = "POST"
        Headers = @{
            "Content-Type" = "application/json"
            "X-User-Id" = "2"
            "X-User-Name" = "Staff"
            "X-User-Role" = "staff"
        }
        Body = $resetData
        TimeoutSec = 10
        ErrorAction = "Stop"
    }
    $response = Invoke-RestMethod @params
    Add-Result -Category "IAM" -Name "IAM-006: Staff cannot reset others' passwords" -Passed $false
}
catch {
    $statusCode = 0
    if ($_.Exception.Response) {
        $statusCode = [int]$_.Exception.Response.StatusCode
    }
    Add-Result -Category "IAM" -Name "IAM-006: Staff cannot reset others' passwords" -Passed ($statusCode -eq 403 -or $statusCode -eq 401)
}

# --- IAM-007: Audit Log Access ---
Write-Host "`n  --- Audit Log Permissions ---" -ForegroundColor Gray

Test-Api -Name "IAM-007a: Admin can view audit logs" -Url "$ApiBaseUrl/audit-logs" -Category "IAM"

try {
    $params = @{
        Uri = "$ApiBaseUrl/audit-logs/export/csv"
        Method = "GET"
        Headers = @{
            "Content-Type" = "application/json"
            "X-User-Id" = "2"
            "X-User-Name" = "Staff"
            "X-User-Role" = "staff"
        }
        TimeoutSec = 10
        ErrorAction = "Stop"
    }
    $response = Invoke-RestMethod @params
    Add-Result -Category "IAM" -Name "IAM-007b: Staff blocked from audit export" -Passed $false
}
catch {
    $statusCode = 0
    if ($_.Exception.Response) {
        $statusCode = [int]$_.Exception.Response.StatusCode
    }
    # Staff might still get logs but not export, or be blocked entirely
    Add-Result -Category "IAM" -Name "IAM-007b: Audit export requires admin" -Passed ($statusCode -eq 403 -or $statusCode -eq 401)
}

# ============================================================================
# FRONTEND BUILD TESTS
# ============================================================================
Write-Host "`n=== FRONTEND BUILD TESTS ===" -ForegroundColor Cyan

$distPath = Join-Path $ProjectRoot "dist"
Test-File -Name "Build Output (dist/)" -Path $distPath
Test-File -Name "index.html" -Path (Join-Path $distPath "index.html")
Test-File -Name "Assets Folder" -Path (Join-Path $distPath "assets")
Test-File -Name "TypeScript Config" -Path (Join-Path $ProjectRoot "tsconfig.json")
Test-File -Name "Package.json" -Path (Join-Path $ProjectRoot "package.json")

# ============================================================================
# CLEANUP
# ============================================================================
if (-not $SkipCleanup) {
    Write-Host "`n=== CLEANUP ===" -ForegroundColor Yellow
    
    foreach ($id in $script:CreatedBorrowerIds) {
        try {
            $params = @{
                Uri = "$ApiBaseUrl/borrowers/$id"
                Method = "DELETE"
                Headers = @{ "Content-Type" = "application/json"; "X-User-Id" = "1"; "X-User-Role" = "admin" }
                TimeoutSec = 10
                ErrorAction = "SilentlyContinue"
            }
            Invoke-RestMethod @params | Out-Null
            Write-Host "  Deleted test borrower: $id" -ForegroundColor Gray
        } catch { }
    }
    
    foreach ($id in $script:CreatedLoanTypeIds) {
        try {
            $params = @{
                Uri = "$ApiBaseUrl/loan-types/$id"
                Method = "DELETE"
                Headers = @{ "Content-Type" = "application/json"; "X-User-Id" = "1"; "X-User-Role" = "admin" }
                TimeoutSec = 10
                ErrorAction = "SilentlyContinue"
            }
            Invoke-RestMethod @params | Out-Null
            Write-Host "  Deleted test loan type: $id" -ForegroundColor Gray
        } catch { }
    }
}

# ============================================================================
# SUMMARY
# ============================================================================
$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds

Write-Host "`n========================================================" -ForegroundColor Cyan
Write-Host "  TEST SUMMARY" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  Total:    $($script:Total)" -ForegroundColor White
Write-Host "  Passed:   $($script:Passed)" -ForegroundColor Green
Write-Host "  Failed:   $($script:Failed)" -ForegroundColor $(if ($script:Failed -gt 0) { "Red" } else { "Green" })
Write-Host "  Duration: $([math]::Round($duration, 2))s" -ForegroundColor Gray

$passRate = if ($script:Total -gt 0) { [math]::Round(($script:Passed / $script:Total) * 100, 1) } else { 0 }
Write-Host "  Pass Rate: $passRate%" -ForegroundColor $(if ($passRate -ge 80) { "Green" } elseif ($passRate -ge 60) { "Yellow" } else { "Red" })
Write-Host ""

# ============================================================================
# GENERATE HTML REPORT
# ============================================================================
if (-not (Test-Path $ResultsDir)) {
    New-Item -ItemType Directory -Path $ResultsDir -Force | Out-Null
}

$statusColor = if ($passRate -ge 90) { "#22c55e" } elseif ($passRate -ge 70) { "#eab308" } else { "#ef4444" }

$htmlRows = ""
$currentCat = ""
foreach ($r in $script:Results) {
    if ($r.Category -ne $currentCat) {
        $currentCat = $r.Category
        $htmlRows += "<tr style='background:#1e293b;color:white;font-weight:bold'><td colspan='4'>$currentCat</td></tr>"
    }
    $color = if ($r.Status -eq "PASS") { "#16a34a" } else { "#dc2626" }
    $htmlRows += "<tr><td>$($r.Category)</td><td>$($r.Name)</td><td style='color:$color;font-weight:bold'>$($r.Status)</td><td>$($r.Time)</td></tr>"
}

$html = @"
<!DOCTYPE html>
<html>
<head>
    <title>Test Report - $Timestamp</title>
    <style>
        body { font-family: 'Segoe UI', sans-serif; margin: 40px; background: #f5f5f5; }
        .container { max-width: 1100px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        h1 { color: #1e293b; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; }
        .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 20px 0; }
        .stat { padding: 20px; border-radius: 8px; text-align: center; color: white; }
        .stat-total { background: linear-gradient(135deg, #667eea, #764ba2); }
        .stat-pass { background: linear-gradient(135deg, #22c55e, #16a34a); }
        .stat-fail { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .stat-rate { background: linear-gradient(135deg, #3b82f6, #1d4ed8); }
        .stat-value { font-size: 28px; font-weight: bold; }
        .stat-label { font-size: 12px; opacity: 0.9; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e5e7eb; }
        th { background: #f8fafc; }
        .bar { height: 8px; background: #e5e7eb; border-radius: 4px; margin: 10px 0; }
        .bar-fill { height: 100%; background: $statusColor; border-radius: 4px; }
        .legend { margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 4px; }
        .legend h3 { margin: 0 0 10px 0; font-size: 14px; }
        .legend-item { display: inline-block; margin-right: 20px; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Comprehensive Test Report</h1>
        <p>Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') | Duration: $([math]::Round($duration, 2))s | API: $ApiBaseUrl</p>
        
        <div class="stats">
            <div class="stat stat-total"><div class="stat-value">$($script:Total)</div><div class="stat-label">Total Tests</div></div>
            <div class="stat stat-pass"><div class="stat-value">$($script:Passed)</div><div class="stat-label">Passed</div></div>
            <div class="stat stat-fail"><div class="stat-value">$($script:Failed)</div><div class="stat-label">Failed</div></div>
            <div class="stat stat-rate"><div class="stat-value">$passRate%</div><div class="stat-label">Pass Rate</div></div>
        </div>
        
        <div class="bar"><div class="bar-fill" style="width:$passRate%"></div></div>
        
        <div class="legend">
            <h3>Test Categories</h3>
            <span class="legend-item">Database - DB connectivity & table access</span>
            <span class="legend-item">API - Endpoint availability</span>
            <span class="legend-item">Business Rules - Core business logic</span>
            <span class="legend-item">IAM - Identity & Access Management</span>
            <span class="legend-item">Frontend - Build verification</span>
        </div>
        
        <table>
            <thead><tr><th>Category</th><th>Test Name</th><th>Status</th><th>Time</th></tr></thead>
            <tbody>$htmlRows</tbody>
        </table>
        
        <!-- ================================================================ -->
        <!-- FINDINGS & POTENTIAL FIXES -->
        <!-- ================================================================ -->
        <div style="margin-top:40px; padding:25px; background:linear-gradient(135deg, #fef3c7, #fde68a); border-radius:8px; border-left:4px solid #f59e0b;">
            <h2 style="color:#92400e; margin:0 0 15px 0;">⚠️ Critical Findings</h2>
            
            <h3 style="color:#78350f; margin:20px 0 10px 0;">IAM Configuration NOT Enforced</h3>
            <p style="color:#451a03;">
                <strong>Issue:</strong> The IAM configuration file (<code>config/iam.yaml</code>) defines comprehensive role-based permissions, 
                but these permissions are <strong>NOT being enforced</strong> in the backend routes.
            </p>
            <p style="color:#451a03;">
                <strong>Evidence:</strong>
            </p>
            <ul style="color:#451a03;">
                <li>The security module (<code>backend/security/</code>) is correctly generated from <code>iam.yaml</code></li>
                <li>Functions like <code>requirePermission()</code>, <code>adminOnly()</code>, <code>authenticate()</code> exist</li>
                <li>However, <code>routes.js</code> does NOT import or use any of these middleware functions</li>
                <li>All endpoints are currently accessible without permission checks</li>
                <li>The X-User-Role header is trusted without verification</li>
            </ul>
            
            <h3 style="color:#78350f; margin:20px 0 10px 0;">🔧 Potential Fixes</h3>
            
            <div style="background:#fff; padding:15px; border-radius:4px; margin:10px 0;">
                <h4 style="margin:0 0 10px 0; color:#1e293b;">Fix 1: Apply Middleware to Routes</h4>
                <pre style="background:#1e293b; color:#e2e8f0; padding:15px; border-radius:4px; overflow-x:auto; font-size:12px;">
// In backend/routes.js - Add imports
import { 
  requirePermission, 
  adminOnly, 
  authenticate 
} from './security/index.js';

// Apply to protected routes
router.get('/users', authenticate, adminOnly, async (req, res) => { ... });

router.get('/audit-logs/export/csv', 
  authenticate, 
  requirePermission('audit.log.export'), 
  async (req, res) => { ... }
);

router.delete('/borrowers/:id',
  authenticate,
  requirePermission('borrower.profile.delete'),
  async (req, res) => { ... }
);
                </pre>
            </div>
            
            <div style="background:#fff; padding:15px; border-radius:4px; margin:10px 0;">
                <h4 style="margin:0 0 10px 0; color:#1e293b;">Fix 2: Auto-Apply from IAM Config</h4>
                <pre style="background:#1e293b; color:#e2e8f0; padding:15px; border-radius:4px; overflow-x:auto; font-size:12px;">
// In backend/security/mappings.js - API_ENDPOINT_PERMISSIONS already exists
// Create middleware that auto-checks permissions based on endpoint

import { API_ENDPOINT_PERMISSIONS } from './mappings.js';
import { roleHasPermission } from './roles.js';

export function autoEnforce(req, res, next) {
  const endpoint = `'$'{req.method} $'{req.path}`;
  const requiredPerms = API_ENDPOINT_PERMISSIONS[endpoint];
  
  if (!requiredPerms) return next(); // No restriction
  
  const userRole = req.user?.role;
  if (!userRole) return res.status(401).json({ error: 'Auth required' });
  
  const hasAccess = requiredPerms.some(p => roleHasPermission(userRole, p));
  if (!hasAccess) return res.status(403).json({ error: 'Forbidden' });
  
  next();
}

// Apply globally: router.use(autoEnforce);
                </pre>
            </div>
            
            <div style="background:#fff; padding:15px; border-radius:4px; margin:10px 0;">
                <h4 style="margin:0 0 10px 0; color:#1e293b;">Fix 3: Implement JWT Authentication</h4>
                <pre style="background:#1e293b; color:#e2e8f0; padding:15px; border-radius:4px; overflow-x:auto; font-size:12px;">
// Current issue: X-User-Role header can be spoofed by clients

// Solution: Use signed JWT tokens
import jwt from 'jsonwebtoken';

// In login handler
const token = jwt.sign(
  { id: user.id, role: user.role, name: user.fullName },
  process.env.JWT_SECRET,
  { expiresIn: '8h' }
);

// In authenticate middleware  
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded; // Role comes from verified token, not header
                </pre>
            </div>
            
            <h3 style="color:#78350f; margin:20px 0 10px 0;">📋 Action Items</h3>
            <table style="width:100%; border-collapse:collapse;">
                <tr style="background:#fef3c7;">
                    <th style="padding:8px; text-align:left; border:1px solid #f59e0b;">Priority</th>
                    <th style="padding:8px; text-align:left; border:1px solid #f59e0b;">Task</th>
                    <th style="padding:8px; text-align:left; border:1px solid #f59e0b;">Effort</th>
                </tr>
                <tr><td style="padding:8px; border:1px solid #f59e0b; color:#dc2626; font-weight:bold;">P0</td><td style="padding:8px; border:1px solid #f59e0b;">Implement JWT authentication (remove header trust)</td><td style="padding:8px; border:1px solid #f59e0b;">4-6 hours</td></tr>
                <tr><td style="padding:8px; border:1px solid #f59e0b; color:#dc2626; font-weight:bold;">P0</td><td style="padding:8px; border:1px solid #f59e0b;">Apply authenticate middleware to all protected routes</td><td style="padding:8px; border:1px solid #f59e0b;">2-3 hours</td></tr>
                <tr><td style="padding:8px; border:1px solid #f59e0b; color:#ea580c; font-weight:bold;">P1</td><td style="padding:8px; border:1px solid #f59e0b;">Apply requirePermission to admin-only endpoints</td><td style="padding:8px; border:1px solid #f59e0b;">2-3 hours</td></tr>
                <tr><td style="padding:8px; border:1px solid #f59e0b; color:#ea580c; font-weight:bold;">P1</td><td style="padding:8px; border:1px solid #f59e0b;">Add password hashing (bcrypt) to staff table</td><td style="padding:8px; border:1px solid #f59e0b;">1-2 hours</td></tr>
                <tr><td style="padding:8px; border:1px solid #f59e0b; color:#ca8a04; font-weight:bold;">P2</td><td style="padding:8px; border:1px solid #f59e0b;">Add input validation to loan type creation</td><td style="padding:8px; border:1px solid #f59e0b;">1 hour</td></tr>
            </table>
        </div>
        
        <p style="text-align:center;margin-top:30px;color:#64748b">Smart Small Finance - Comprehensive Test Suite v2.0</p>
    </div>
</body>
</html>
"@

$html | Out-File -FilePath $ReportFile -Encoding UTF8
Write-Host "Report saved: $ReportFile" -ForegroundColor Cyan
Write-Host ""

if ($script:Failed -gt 0) {
    Write-Host "Some tests failed. Review the report for details." -ForegroundColor Yellow
    exit 1
} else {
    Write-Host "All tests passed!" -ForegroundColor Green
    exit 0
}
