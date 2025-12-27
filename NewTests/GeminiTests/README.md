# Gemini Test Suite (Modular)

This directory contains targeted test cases derived from a deep code analysis of the `backend/routes.js` and `init.sql` files.
The suite has been modularized for maintainability and readability.

## Project Structure

```text
GeminiTests/
├── run-gemini-tests.ps1       # Main Entry Point (Orchestrator)
├── modules/                   # Shared Infrastructure Code
│   ├── ApiHelpers.psm1        # HTTP/REST wrappers
│   ├── TestHelpers.psm1       # Assertions & Logging
│   └── ReportHelpers.psm1     # HTML Generation Logic
├── scenarios/                 # Test Logic Encapuslation
│   ├── 01_Authentication.ps1  # Login & Token Management
│   ├── 02_CascadingLogic.ps1  # Complex Business Logic Tests
│   ├── 03_Security.ps1        # Access Control Tests
│   └── 04_FrontendChecks.ps1  # Static Analysis (Responsive & Print)
└── results/                   # Output Reports
```

## How to Run

Run the main script using PowerShell. It will automatically load necessary modules and execute defined scenarios.

```powershell
.\run-gemini-tests.ps1
```

## Adding New Tests

1.  Create a new file in `scenarios/` (e.g., `04_MyNewTest.ps1`).
2.  Define a function that accepts minimal params (like `$ApiBaseUrl`, `$AuthHeader`).
3.  Use `Invoke-Api` to call endpoints.
4.  Use `Assert-Test` to verify results.
5.  Return an array (or List) of result objects.
6.  Add a call to your function in `run-gemini-tests.ps1`.
