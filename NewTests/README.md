# Smart Small Finance - Comprehensive Test Suite

## 📋 Overview

This folder contains a complete test automation framework for the Smart Small Finance Loan Manager application. Run these tests after every build to ensure system integrity.

## 🚀 Quick Start

```powershell
# Navigate to the NewTests folder
cd NewTests

# Run all tests
.\run-all-tests.ps1

# Run quick smoke tests
.\run-all-tests.ps1 -Quick

# Run with HTML report
.\run-all-tests.ps1 -GenerateReport
```

## 📁 Folder Structure

```
NewTests/
├── run-all-tests.ps1       # Main test runner script
├── README.md               # This file
├── config/
│   └── test-config.json    # Test configuration
├── tests/
│   ├── api/                # API endpoint tests
│   ├── db/                 # Database tests
│   ├── backend/            # Backend logic tests
│   ├── frontend/           # Frontend build tests
│   ├── integration/        # Integration tests
│   └── security/           # Security tests
├── fixtures/               # Test data fixtures
├── utils/                  # Utility scripts
└── results/                # Test results & reports
```

## 🎯 Test Categories

### 1. Database Tests
- Connection verification
- Table accessibility (borrowers, loans, collections, staff, etc.)
- Trigger functionality
- Index verification

### 2. API Endpoint Tests
- All CRUD operations for each entity
- Response format validation
- Error handling verification
- Authentication endpoints

### 3. Backend Logic Tests
- EMI calculation accuracy
- Business rule enforcement
- Cascade operations
- Duplicate prevention

### 4. Frontend Build Tests
- Build output verification
- Asset bundling
- TypeScript compilation
- Source map presence

### 5. Integration Tests
- Full CRUD lifecycle
- Cross-entity consistency
- Audit trail generation
- Statistics calculation

### 6. Security Tests
- Authentication requirements
- SQL injection prevention
- Input sanitization
- Rate limiting

## ⚙️ Configuration

### Command Line Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `-Quick` | Run only smoke tests | `.\run-all-tests.ps1 -Quick` |
| `-Verbose` | Show detailed output | `.\run-all-tests.ps1 -Verbose` |
| `-Category` | Run specific category | `.\run-all-tests.ps1 -Category api` |
| `-ApiBaseUrl` | Custom API URL | `.\run-all-tests.ps1 -ApiBaseUrl "http://prod:3000/api"` |
| `-SkipDbTests` | Skip database tests | `.\run-all-tests.ps1 -SkipDbTests` |
| `-GenerateReport` | Generate HTML report | `.\run-all-tests.ps1 -GenerateReport` |

### Categories
- `db` - Database tests only
- `api` - API endpoint tests only
- `backend` - Backend logic tests only
- `frontend` - Frontend build tests only
- `integration` - Integration tests only
- `all` - Run all tests (default)

## 📊 Test Reports

When running with `-GenerateReport`, an HTML report is generated in:
```
NewTests/results/test-report_YYYY-MM-DD_HH-mm-ss.html
```

## 🔧 Prerequisites

1. **PowerShell 5.1+** or **PowerShell Core 7+**
2. **Backend server running** at `http://localhost:3000`
3. **Database connected** (PostgreSQL)
4. **Frontend built** (`npm run build` executed)

## 🏃 Running in CI/CD

### GitHub Actions
```yaml
- name: Run Tests
  run: |
    cd NewTests
    pwsh -File run-all-tests.ps1 -GenerateReport
  shell: pwsh
```

### Jenkins
```groovy
stage('Test') {
    steps {
        dir('NewTests') {
            powershell './run-all-tests.ps1 -GenerateReport'
        }
    }
}
```

### Azure DevOps
```yaml
- task: PowerShell@2
  inputs:
    filePath: 'NewTests/run-all-tests.ps1'
    arguments: '-GenerateReport'
```

## 🛠️ Troubleshooting

### Common Issues

**1. "Cannot connect to API"**
- Ensure backend is running: `npm run server`
- Check API URL: default is `http://localhost:3000/api`

**2. "Database not connected"**
- Ensure PostgreSQL is running
- Check `.env` file for correct database credentials

**3. "Build output not found"**
- Run `npm run build` before testing

**4. "PowerShell execution policy"**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## 📝 Adding New Tests

1. Create a new function in `run-all-tests.ps1`:
```powershell
function Run-MyNewTests {
    Write-TestHeader "MY NEW TESTS"
    
    # Your test logic
    $result = Test-Endpoint -Url "$ApiBaseUrl/my-endpoint"
    Write-TestResult -TestName "My Test" -Passed $result.Success -Category "MyCategory"
}
```

2. Call it from the main execution block.

## 🔒 Security Considerations

- Test data is cleaned up after each test run
- No production data is modified
- API calls use test headers for identification
- Sensitive endpoints are tested for proper auth

## 📞 Support

For issues with the test suite, check:
1. Backend server logs
2. PowerShell error messages
3. `results/` folder for detailed reports

---

*Smart Small Finance - Automated Testing Framework v1.0*
