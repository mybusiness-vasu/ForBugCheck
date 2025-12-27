
# ApiHelpers.psm1
# Handles low-level HTTP communication with the API

function Invoke-Api {
    <#
    .SYNOPSIS
        Sends a REST request to the API.
    .DESCRIPTION
        Wrapper around Invoke-RestMethod that handles errors gracefully 
        and normalizes the response objects.
    #>
    param(
        [string]$Method,
        [string]$Url,
        [string]$Body = $null,
        [hashtable]$Headers = @{}
    )
    
    try {
        $params = @{
            Uri = $Url
            Method = $Method
            Headers = $Headers
            ContentType = "application/json"
        }
        if ($Body) { $params.Body = $Body }
        
        $response = Invoke-RestMethod @params
        return @{ Success = $true; Data = $response; StatusCode = 200 }
    }
    catch {
        $statusCode = if ($_.Exception.Response) { $_.Exception.Response.StatusCode.value__ } else { 500 }
        
        # Robust error body reading
        $errorData = if ($_.Exception.Response) { 
             $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
             $bodyContent = $reader.ReadToEnd()
             try { $bodyContent | ConvertFrom-Json } catch { $bodyContent }
        } else { $null }
        
        return @{ 
            Success = $false; 
            StatusCode = $statusCode; 
            Error = $errorData; 
            Message = $_.Exception.Message 
        }
    }
}

Export-ModuleMember -Function Invoke-Api
