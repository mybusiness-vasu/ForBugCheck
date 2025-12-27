
# 04_FrontendChecks.ps1

function Test-FrontendChecks {
    param($FrontendPath = "$PSScriptRoot\..\..\..\frontend")
    
    Write-Header "4. Frontend Static Analysis (Responsive & Print)"
    $scenarioResults = @()

    if (-not (Test-Path $FrontendPath)) {
        return @(Assert-Test "Frontend Directory Found" $false "Path not found: $FrontendPath")
    }

    # 1. Responsiveness Check
    # We expect all major page components to utilize Tailwind responsive modifiers
    $pagesPath = Join-Path $FrontendPath "pages"
    $pageFiles = Get-ChildItem -Path $pagesPath -Filter "*.tsx" -Recurse

    foreach ($file in $pageFiles) {
        $content = Get-Content $file.FullName -Raw
        
        # Check for responsive prefixes
        $hasResponsive = $content -match "sm:|md:|lg:|xl:|2xl:|hidden md:block|block md:hidden"
        
        $scenarioResults += Assert-Test "Responsive Design: $($file.Name)" $hasResponsive "Checked for Tailwind responsive prefixes"
    }

    # 2. Print Functionality Check
    # We verify that key reporting pages implement printing logic (either window.print or media queries)
    $printablePages = @("RepaymentSchedule.tsx", "BorrowerReports.tsx", "ReportDetail.tsx")
    
    foreach ($pageName in $printablePages) {
        $file = $pageFiles | Where-Object { $_.Name -eq $pageName } | Select-Object -First 1
        
        if ($file) {
            $content = Get-Content $file.FullName -Raw
            # Check for print implementation
            $hasPrint = ($content -match "window\.print") -or ($content -match "@media print") -or ($content -match "react-to-print") -or ($content -match "window\.open")
            
            $scenarioResults += Assert-Test "Print Functionality: $pageName" $hasPrint "Checked for print logic implementation"
        } else {
            $scenarioResults += Assert-Test "Print Functionality: $pageName" $false "File not found"
        }
    }

    return $scenarioResults
}
