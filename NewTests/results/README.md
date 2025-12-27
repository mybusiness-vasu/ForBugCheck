# Test Results Directory

This directory stores test execution reports and results.

## Files Generated

- `test-report_YYYY-MM-DD_HH-mm-ss.html` - HTML test reports
- `test-results_YYYY-MM-DD_HH-mm-ss.json` - JSON results (optional)

## Cleanup

Old reports are automatically retained. To clean up:

```powershell
# Keep only last 10 reports
Get-ChildItem -Path . -Filter "test-report_*.html" | 
  Sort-Object LastWriteTime -Descending | 
  Select-Object -Skip 10 | 
  Remove-Item
```
