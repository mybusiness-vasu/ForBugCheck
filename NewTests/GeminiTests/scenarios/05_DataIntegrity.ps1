
# 05_DataIntegrity.ps1

function Test-DataIntegrity {
    param($ApiBaseUrl, $AuthHeader)
    
    Write-Header "5. Data Integrity & Validation"
    $scenarioResults = @()

    # 1. Missing Required Fields (Borrower)
    # Testing that the system rejects incomplete data (preventing "cracks" like null constraint violations)
    $badBorrower = @{
        # Missing fullName
        phone = "9998887776"; 
        address = "Void Address";
        status = "active";
        borrowerType = "individual"
    }
    
    $res = Invoke-Api -Method "POST" -Url "$ApiBaseUrl/borrowers" -Body ($badBorrower | ConvertTo-Json) -Headers $AuthHeader
    
    # We expect failure (Success = $false). If it succeeds, that's a crack!
    $details = if ($res.Success) { "Accepted invalid data" } else { "Correctly rejected: $($res.Error.message)" }
    $scenarioResults += Assert-Test "Reject Missing Required Fields" (-not $res.Success) $details

    # 2. XSS Payload Check
    # Ensure system handles special chars safely (even if it accepts them, it shouldn't crash 500)
    $xssName = "alert('XSS')"
    $xssBorrower = @{
        fullName = $xssName;
        phone = "9998887776";
        address = "Hacker Way";
        city = "DarkWeb";
        state = "Void";
        pinCode = "000000";
        status = "active";
        borrowerType = "individual"
    }
    
    $resXss = Invoke-Api -Method "POST" -Url "$ApiBaseUrl/borrowers" -Body ($xssBorrower | ConvertTo-Json) -Headers $AuthHeader
    
    # We just want to ensure it either accepts it as safe string or rejects it (not 500)
    $cleanHandling = ($resXss.StatusCode -eq 200 -or $resXss.StatusCode -eq 201 -or $resXss.StatusCode -eq 400)
    $scenarioResults += Assert-Test "Handle Special/Script Chars" $cleanHandling "Status Code: $($resXss.StatusCode)"

    # 3. Constraint Violation Check (Duplicate Phone if applicable or explicit constraint)
    # The system should handle DB constraints gracefully (usually 500 in current implementation, but shouldn't crash the server)
    # We'll use the ID from XSS borrower if created
    if ($resXss.Success) {
         $id = $resXss.Data.data.id
         # Try to create EXACT same borrower again (if phone unique constraint exists)
         # Per schema, phone might not be unique, but let's check basic robustness
         $resDup = Invoke-Api -Method "POST" -Url "$ApiBaseUrl/borrowers" -Body ($xssBorrower | ConvertTo-Json) -Headers $AuthHeader
         
         # Just ensuring it returns a response (server alive)
         $scenarioResults += Assert-Test "Data Duplication Handling" ($resDup.StatusCode -gt 0) "Response received: $($resDup.StatusCode)"
    }

    return $scenarioResults
}
