# API Testing Guide

## Overview

This project includes a comprehensive test suite to verify all API endpoints and validation logic.

## Test Suite

The test suite (`test-api-endpoints.js`) covers:

### ✅ Borrower Operations
- Create borrower with valid data
- Create borrower with invalid phone (validation test)
- Update borrower with partial data
- Update borrower with empty optional fields

### ✅ Loan Type Operations
- Create loan type with valid data
- Create loan type with invalid interest rate (validation test)
- Update loan type with partial data

### ✅ Loan Operations
- Create loan with valid data
- Create loan with negative amount (validation test)
- Update loan status and foreclosure info

### ✅ Collection Operations
- Create collection with valid data
- Create collection with invalid payment mode (validation test)

### ✅ Staff Operations
- Create staff with valid data
- Update staff with partial data

### ✅ Repayment Method Operations
- Create repayment method with valid data
- Update repayment method with partial data

## Running the Tests

### Prerequisites
1. Database must be running: `docker-compose up -d`
2. API server must be running: Open a terminal and run `npm run dev`

### Run Tests (Option 1 - Separate Terminal)
Open a **NEW** terminal window and run:
```powershell
node test-api-endpoints.js
```

### Run Tests (Option 2 - PowerShell Script)
```powershell
.\run-tests.ps1
```

### Run Tests (Option 3 - Manual API Testing)
You can also test individual endpoints manually:

```powershell
# Test create borrower
curl -X POST http://localhost:3000/api/borrowers `
  -H "Content-Type: application/json" `
  -d '{"fullName":"Test User","displayName":"Test","gender":"male","phone":"9876543210","address":"Test","city":"Test","state":"Test","pinCode":"123456"}'

# Test get all borrowers
curl http://localhost:3000/api/borrowers

# Test update borrower
curl -X PUT http://localhost:3000/api/borrowers/1 `
  -H "Content-Type: application/json" `
  -d '{"displayName":"Updated"}'
```

## Test Results

The test suite will output:
- ✅ PASS: Green checkmarks for successful tests
- ❌ FAIL: Red X marks for failed tests
- Summary statistics at the end

Expected output:
```
🚀 Starting API Endpoint Test Suite...

📋 Testing Borrower Operations...
✅ PASS: Create Borrower - Valid Data
   ID: 123
✅ PASS: Create Borrower - Invalid Phone
   Correctly rejected
...

📊 TEST SUMMARY
==================================================
✅ Passed: 18
❌ Failed: 0
📈 Total: 18
🎯 Success Rate: 100.0%
```

## What the Tests Verify

### Validation Tests
- ✅ Phone numbers must be exactly 10 digits
- ✅ PIN codes must be exactly 6 digits
- ✅ Interest rates must be between 0-100
- ✅ Amounts must be positive
- ✅ Enum values must be from allowed list
- ✅ Empty optional fields don't trigger validation errors

### CamelCase/snake_case Conversion
- ✅ Frontend sends camelCase (e.g., `fullName`)
- ✅ Backend converts to snake_case for validation (e.g., `full_name`)
- ✅ Database uses snake_case
- ✅ Response converts back to camelCase

### Data Integrity
- ✅ Auto-generated codes (BOR###, LN#####, etc.)
- ✅ Triggers fire correctly
- ✅ Foreign key constraints enforced
- ✅ Conflict detection works

## Cleanup

The test suite automatically cleans up all test data after running.

## Troubleshooting

### "Connection refused" error
- Make sure the API server is running on port 3000
- Check: `curl http://localhost:3000/api/borrowers`

### "Database error"
- Ensure PostgreSQL container is running: `docker ps`
- Restart if needed: `docker-compose restart`

### Tests fail with validation errors
- Review the error messages in the output
- Check server logs for detailed error information
- Verify the validation rules in `server/utils/validation.js`

## Coverage

The test suite covers:
- ✅ All CRUD operations (Create, Read, Update, Delete where applicable)
- ✅ Positive test cases (valid data)
- ✅ Negative test cases (invalid data)
- ✅ Validation edge cases
- ✅ Partial updates with empty fields
- ✅ Field name conversions (camelCase ↔ snake_case)

## Next Steps

After all tests pass:
1. ✅ Test the UI manually in the browser
2. ✅ Verify dashboard statistics are correct
3. ✅ Test complex workflows (create borrower → create loan → add collection)
4. ✅ Test error handling in the UI
