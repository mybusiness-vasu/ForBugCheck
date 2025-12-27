
# 01_Authentication.ps1

function Test-Authentication {
    param($ApiBaseUrl, $AdminUsername, $AdminPassword)
    
    Write-Header "1. Authentication (Setup)"
    
    $loginRes = Invoke-Api -Method "POST" -Url "$ApiBaseUrl/auth/login" -Body (@{ username=$AdminUsername; password=$AdminPassword } | ConvertTo-Json)

    if (-not $loginRes.Success) {
        Write-ErrorMsg "Failed to login as admin. Cannot proceed. Error: $($loginRes.Message)"
        return @{
            Success = $false
            Result = (Assert-Test "Admin Login" $false "Failed to authenticate")
            AuthHeader = $null
        }
    }
    
    $token = $loginRes.Data.token
    if (-not $token -and $loginRes.Data.data.token) { $token = $loginRes.Data.data.token }
    
    $authHeader = @{ "Authorization" = "Bearer $token"; "x-user-id" = "1" }
    
    return @{
        Success = $true
        Result = (Assert-Test "Admin Login" $true "Token received")
        AuthHeader = $authHeader
    }
}
