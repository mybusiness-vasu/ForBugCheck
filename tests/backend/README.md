# Backend Tests

## Overview
Tests for the Express.js API server and business logic.

## Structure

```
backend/
├── unit/                           # Pure logic tests (no server needed)
│   ├── emi-calculator.test.js      # EMI calculation formulas
│   └── validation.test.js          # Input validation rules
│
└── integration/                    # API tests (requires running server)
    ├── comprehensive-api-tests.js  # Full CRUD operations
    └── schema-validation.test.js   # Database schema validation
```

## Running

```bash
# All backend tests
npm run test:backend

# Unit tests only (fast, no server)
npm run test:backend:unit

# API tests only (needs server running)
npm run test:backend:api
```

## Unit Tests

### emi-calculator.test.js
Tests the EMI calculation formula:
- Monthly repayment calculations
- Weekly repayment calculations  
- Daily repayment calculations
- Edge cases (zero interest, short tenure, etc.)

### validation.test.js
Tests input validation:
- Phone number validation (10 digits)
- PAN format validation
- Email format validation
- Required field checks
- Enum validations

## Integration Tests

### comprehensive-api-tests.js
Tests all API endpoints:
- Borrowers CRUD
- Loans CRUD
- Collections CRUD
- Staff CRUD
- Loan Types CRUD
- Repayment Methods CRUD

### schema-validation.test.js
Tests database schema:
- Table existence
- Column types
- Constraints
- Indexes

## Prerequisites

For **unit tests**: Node.js only
For **integration tests**: Running API server (Docker or dev mode)
