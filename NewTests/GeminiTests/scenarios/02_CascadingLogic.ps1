
# 02_CascadingLogic.ps1

function Test-CascadingLogic {
    param($ApiBaseUrl, $AuthHeader)
    
    Write-Header "2. Testing Cascading Logic (Borrower Status -> Loan Status)"
    $scenarioResults = @()

    # 2.1 Create Test Borrower
    $borrowerData = @{
        fullName = "Modular Test User $(Get-Random)";
        phone = "999$(Get-Random -Minimum 1000000 -Maximum 9999999)"; 
        address = "Test Address";
        city = "Test City";
        state = "Test State";
        pinCode = "123456";
        status = "active";
        borrowerType = "individual"
    }
    $createBorrowerRes = Invoke-Api -Method "POST" -Url "$ApiBaseUrl/borrowers" -Body ($borrowerData | ConvertTo-Json) -Headers $AuthHeader
    $borrowerId = $createBorrowerRes.Data.data.id

    $scenarioResults += Assert-Test "Create Test Borrower" ($createBorrowerRes.Success -and $borrowerId) "ID: $borrowerId"

    if (-not $borrowerId) { return @{ Results = $scenarioResults; BorrowerId = $null; LoanId = $null } }

    # 2.2 Create Test Loan
    # Fetch a valid Loan Type ID
    $loanTypesRes = Invoke-Api -Method "GET" -Url "$ApiBaseUrl/loan-types" -Headers $AuthHeader
    $data = @($loanTypesRes.Data.data)
    $loanTypeId = if ($loanTypesRes.Success -and $data.Count -gt 0) { $data[0].id } else { "1" }
    
    Write-Info "Using Loan Type ID: $loanTypeId"

    $loanData = @{
        borrowerId = $borrowerId;
        borrowerName = $borrowerData.fullName;
        loanTypeId = $loanTypeId; 
        principalAmount = 10000;
        interestRate = 12;
        tenure = 12;
        repaymentFrequency = "monthly";
        processingFee = 100;
        disbursementDate = (Get-Date).ToString("yyyy-MM-dd");
        startDate = (Get-Date).ToString("yyyy-MM-dd");
    }
    
    $createLoanRes = Invoke-Api -Method "POST" -Url "$ApiBaseUrl/loans" -Body ($loanData | ConvertTo-Json) -Headers $AuthHeader
    $loanId = $createLoanRes.Data.data.id
    
    if (-not $createLoanRes.Success) {
         Write-ErrorMsg "Failed to create loan. Error: $($createLoanRes.Error)"
    }

    $scenarioResults += Assert-Test "Create Test Loan" ($createLoanRes.Success) "ID: $loanId"
    
    if ($loanId) {
        # 2.3 CASCADE: Mark Borrower as Deceased
        $updateBorrowerData = @{ foreclosureStatus = "deceased" }
        $updateRes = Invoke-Api -Method "PUT" -Url "$ApiBaseUrl/borrowers/$borrowerId" -Body ($updateBorrowerData | ConvertTo-Json) -Headers $AuthHeader
        
        $scenarioResults += Assert-Test "Update Borrower to Deceased" $updateRes.Success
        
        # 2.4 Verify Loan became Unrecoverable
        $getLoanRes = Invoke-Api -Method "GET" -Url "$ApiBaseUrl/loans/$loanId" -Headers $AuthHeader
        $loanStatus = $getLoanRes.Data.data.status
        
        $scenarioResults += Assert-Test "Loan Cascaded to Unrecoverable" ($loanStatus -eq "unrecoverable") "Actual: $loanStatus"
        
        # 2.5 RESTORE: Mark Borrower as Active
        $restoreBorrowerData = @{ foreclosureStatus = "active" }
        $restoreRes = Invoke-Api -Method "PUT" -Url "$ApiBaseUrl/borrowers/$borrowerId" -Body ($restoreBorrowerData | ConvertTo-Json) -Headers $AuthHeader
        
        # 2.6 Verify Loan Reactivated
        $getLoanRes2 = Invoke-Api -Method "GET" -Url "$ApiBaseUrl/loans/$loanId" -Headers $AuthHeader
        $loanStatus2 = $getLoanRes2.Data.data.status
        
        $scenarioResults += Assert-Test "Loan Reactivated on Restore" ($loanStatus2 -eq "active") "Actual: $loanStatus2"
    }

    return @{ Results = $scenarioResults; BorrowerId = $borrowerId; LoanId = $loanId }
}
