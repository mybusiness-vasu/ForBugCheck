
# 03_Security.ps1

function Test-Security {
    param($ApiBaseUrl, $AuthHeader, $BorrowerId, $LoanId)
    
    Write-Header "3. Testing Security & Constraints"
    $scenarioResults = @()

    if ($BorrowerId -and $LoanId) {
        # Try to delete borrower with active loan
        $deleteRes = Invoke-Api -Method "DELETE" -Url "$ApiBaseUrl/borrowers/$BorrowerId" -Headers $AuthHeader
        
        # Expect Failure (400 or 409)
        $isBlocked = ($deleteRes.StatusCode -eq 400 -or $deleteRes.StatusCode -eq 409)
        $scenarioResults += Assert-Test "Prevent Deleting Borrower with Loans" $isBlocked "Got Status: $($deleteRes.StatusCode)"
    } else {
        $scenarioResults += Assert-Test "Prevent Deleting Borrower with Loans" $false "Skipped - Dependencies missing"
    }

    return $scenarioResults
}
