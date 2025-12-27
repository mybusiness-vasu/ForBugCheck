
# TestHelpers.psm1
# Handles logging and test assertions

function Write-Header { param([string]$Msg) Write-Host "`n=== $Msg ===" -ForegroundColor Cyan }
function Write-Success { param([string]$Msg) Write-Host "  [PASS] $Msg" -ForegroundColor Green }
function Write-ErrorMsg { param([string]$Msg) Write-Host "  [FAIL] $Msg" -ForegroundColor Red }
function Write-Info { param([string]$Msg) Write-Host "  [INFO] $Msg" -ForegroundColor Yellow }

function Assert-Test {
    <#
    .SYNOPSIS
        Evaluates a condition and returns a result object.
    .DESCRIPTION
        Checks if $Condition is true. Logs to console and returns a custom object
        suitable for the report generator.
    #>
    param(
        [string]$Name,
        [bool]$Condition,
        [string]$Details = ""
    )
    
    $status = if ($Condition) { "PASS" } else { "FAIL" }
    
    if ($Condition) {
        Write-Success "$Name"
    } else {
        Write-ErrorMsg "$Name - $Details"
    }
    
    # Return result object to be collected by the runner
    return [PSCustomObject]@{
        Name = $Name
        Status = $status
        Details = $Details
        Time = Get-Date -Format "HH:mm:ss"
    }
}

Export-ModuleMember -Function Write-Header, Write-Success, Write-ErrorMsg, Write-Info, Assert-Test
