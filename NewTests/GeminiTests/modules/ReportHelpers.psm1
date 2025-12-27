
# ReportHelpers.psm1
# Handles generating the HTML report

function New-HtmlReport {
    param(
        [string]$FilePath,
        [array]$Results,
        [int]$Total,
        [int]$Passed,
        [int]$Failed,
        [TimeSpan]$Duration,
        [DateTime]$GeneratedAt
    )
    
    $css = @"
<style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; color: #1e293b; max-width: 1000px; margin: 0 auto; padding: 20px; }
    h1 { color: #3b82f6; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
    .summary-card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); margin-bottom: 20px; display: flex; gap: 30px; }
    .stat { text-align: center; }
    .stat-val { font-size: 24px; font-weight: bold; }
    .stat-label { font-size: 14px; color: #64748b; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    th { background: #f1f5f9; padding: 12px; text-align: left; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; }
    td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
    .status-pass { color: #16a34a; font-weight: bold; }
    .status-fail { color: #dc2626; font-weight: bold; }
    .badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; }
    .badge-gemini { background: #e0e7ff; color: #4338ca; }
</style>
"@

    $rows = ""
    foreach ($res in $Results) {
        if (!$res) { continue }
        $statusClass = if ($res.Status -eq "PASS") { "status-pass" } else { "status-fail" }
        $rows += "<tr>
            <td><span class='badge badge-gemini'>GEMINI</span></td>
            <td>$($res.Name)</td>
            <td class='$statusClass'>$($res.Status)</td>
            <td>$($res.Details)</td>
            <td>$($res.Time)</td>
        </tr>"
    }

    $html = @"
<!DOCTYPE html>
<html>
<head>
    <title>Gemini Test Report</title>
    $css
</head>
<body>
    <h1>Gemini Test Execution Report</h1>
    
    <div class="summary-card">
        <div class="stat">
            <div class="stat-val">$Total</div>
            <div class="stat-label">Total Tests</div>
        </div>
        <div class="stat">
            <div class="stat-val" style="color: #16a34a;">$Passed</div>
            <div class="stat-label">Passed</div>
        </div>
        <div class="stat">
            <div class="stat-val" style="color: #dc2626;">$Failed</div>
            <div class="stat-label">Failed</div>
        </div>
        <div class="stat">
            <div class="stat-val">$($Duration.TotalSeconds.ToString("N2"))s</div>
            <div class="stat-label">Duration</div>
        </div>
        <div class="stat">
            <div class="stat-val">$($GeneratedAt.ToString("yyyy-MM-dd HH:mm:ss"))</div>
            <div class="stat-label">Generated At</div>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Suite</th>
                <th>Test Case</th>
                <th>Status</th>
                <th>Details</th>
                <th>Time</th>
            </tr>
        </thead>
        <tbody>
            $rows
        </tbody>
    </table>
</body>
</html>
"@

    $html | Out-File -FilePath $FilePath -Encoding UTF8
}

Export-ModuleMember -Function New-HtmlReport
