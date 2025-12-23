# Backend API Contracts Specification
**Version**: 1.0.0  
**Date**: December 23, 2025  
**Status**: Canonical - Single Source of Truth

---

## 1. GLOBAL API STANDARDS

### 1.1 Base URL
```
Development: http://localhost:3000/api
Production: https://api.{domain}/v1
```

### 1.2 Standard Response Structure

**Success Response (2xx)**:
```typescript
{
  success: true,
  data: T, // The actual response payload
  meta?: {
    timestamp: string,    // ISO 8601
    requestId?: string
  }
}
```

**Error Response (4xx, 5xx)**:
```typescript
{
  success: false,
  error: {
    code: string,         // Machine-readable error code
    message: string,      // Human-readable message
    field?: string,       // Field name for validation errors
    details?: any         // Additional context
  },
  meta?: {
    timestamp: string,
    requestId?: string
  }
}
```

### 1.3 Standard Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `NOT_FOUND` | 404 | Resource not found |
| `ALREADY_EXISTS` | 409 | Resource already exists (duplicate) |
| `BUSINESS_RULE_VIOLATION` | 422 | Business logic constraint violated |
| `BORROWER_HAS_ACTIVE_LOANS` | 422 | Cannot delete borrower with loans |
| `BORROWER_NOT_ACTIVE` | 422 | Borrower status prevents operation |
| `LOAN_TYPE_INACTIVE` | 422 | Cannot use inactive loan type |
| `LOAN_ALREADY_CLOSED` | 422 | Cannot modify closed loan |
| `UNAUTHORIZED` | 401 | Authentication required |
| `FORBIDDEN` | 403 | Permission denied |
| `INTERNAL_ERROR` | 500 | Server error |

### 1.4 HTTP Status Code Usage

- `200 OK`: Successful GET, PUT requests
- `201 Created`: Successful POST (resource created)
- `204 No Content`: Successful DELETE
- `400 Bad Request`: Invalid input syntax
- `401 Unauthorized`: Not authenticated
- `403 Forbidden`: Authenticated but not authorized
- `404 Not Found`: Resource doesn't exist
- `409 Conflict`: Duplicate/conflict (e.g., unique constraint)
- `422 Unprocessable Entity`: Business rule violation
- `500 Internal Server Error`: Server fault

### 1.5 Common Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `page` | integer | Page number (1-indexed) | `?page=2` |
| `limit` | integer | Records per page (default 50, max 500) | `?limit=100` |
| `sort` | string | Sort field (prefix `-` for desc) | `?sort=-createdAt` |
| `filter` | object | Filter conditions | `?filter[status]=active` |
| `search` | string | Full-text search | `?search=Prakash` |

---

## 2. BORROWERS API

### 2.1 GET /borrowers
**Description**: List all borrowers with optional filtering and pagination.

**Request**:
```
GET /api/borrowers?status=active&search=Sharma&page=1&limit=50&sort=-createdAt
```

**Query Parameters**:
- `status`: Filter by status (`active`, `deceased`, `missing`, `absconded`, `defaulted`)
- `borrowerType`: Filter by type (`individual`, `company`)
- `search`: Search in fullName, phone, code, pan
- `page`, `limit`, `sort`: Standard pagination

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "code": "BOR001",
      "fullName": "Prakash Sharma",
      "displayName": "Prakash",
      "fatherName": "Raj Sharma",
      "borrowerType": "individual",
      "gender": "male",
      "phone": "9876543214",
      "landline": null,
      "email": "prakash@email.com",
      "govtId": "1234-5678-9012",
      "pan": "ABCDE1234F",
      "gstNumber": null,
      "primaryContactName": null,
      "primaryContactGovtId": null,
      "primaryContactPan": null,
      "address": "155, Nehru Nagar, Main Road",
      "city": "Madurai",
      "state": "Tamil Nadu",
      "pinCode": "625850",
      "status": "active",
      "statusRemarks": null,
      "statusDate": null,
      "createdAt": "2025-12-15T00:00:00Z",
      "createdBy": "1"
    }
  ],
  "meta": {
    "timestamp": "2025-12-23T10:30:00Z",
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 127,
      "totalPages": 3
    }
  }
}
```

---

### 2.2 POST /borrowers
**Description**: Create a new borrower (individual or company).

**Request**:
```json
{
  "fullName": "Rajesh Kumar",
  "displayName": "Rajesh",
  "fatherName": "Suresh Kumar",
  "borrowerType": "individual",
  "gender": "male",
  "phone": "9123456789",
  "landline": "04512345678",
  "email": "rajesh@example.com",
  "govtId": "1111-2222-3333",
  "pan": "ABCDE1234F",
  "address": "123 Main Street",
  "city": "Chennai",
  "state": "Tamil Nadu",
  "pinCode": "600001"
}
```

**Validation Rules**:
- `fullName`: Required, 2-255 chars, trimmed
- `displayName`: Required, 1-100 chars
- `borrowerType`: Required, enum (`individual`, `company`)
- `phone`: Required, unique, exactly 10 digits
- `pan`: Required, format `AAAAANNNNNA`
- `pinCode`: Required, exactly 6 digits
- `email`: Optional, must be valid email, unique if provided
- `govtId`: Required for individuals, format `nnnn-nnnn-nnnn` or `nnnnnnnnnnnn`
- `fatherName`: Required for individuals (2-255 chars)
- `gender`: Required for individuals
- `gstNumber`: Required for companies, format `nnAAAAAnnnnAnZn`
- `primaryContactName`: Required for companies (2-255 chars)

**Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "id": "128",
    "code": "BOR128",
    "fullName": "Rajesh Kumar",
    "status": "active",
    "createdAt": "2025-12-23T10:35:00Z",
    // ... all fields
  }
}
```

**Error Responses**:
- `400 VALIDATION_ERROR`: Invalid input format
- `409 ALREADY_EXISTS`: Phone or email already exists

---

### 2.3 GET /borrowers/:id
**Description**: Get a single borrower by ID.

**Response** (200 OK): Single borrower object
**Error**: `404 NOT_FOUND` if borrower doesn't exist

---

### 2.4 PUT /borrowers/:id
**Description**: Update borrower information.

**Request**: Same as POST but all fields optional except those required by business rules.

**Business Rules Enforced**:
- Cannot change `borrowerType` once set
- Cannot change `code`
- If status changes to `deceased` or `missing`:
  - All active loans must be marked `unrecoverable`
  - `statusDate` must be set to current date
  - `statusRemarks` must be provided

**Response** (200 OK): Updated borrower object

**Error Responses**:
- `400 VALIDATION_ERROR`: Invalid input
- `404 NOT_FOUND`: Borrower doesn't exist
- `409 ALREADY_EXISTS`: Phone/email conflict
- `422 BORROWER_HAS_ACTIVE_LOANS`: Cannot change status with active loans (if required)

---

### 2.5 DELETE /borrowers/:id
**Description**: Delete a borrower (hard delete).

**Business Rules**:
- Cannot delete if any loans exist (active or closed)
- Cannot delete if referenced in any collections

**Response** (204 No Content): Empty body

**Error Responses**:
- `404 NOT_FOUND`: Borrower doesn't exist
- `422 BORROWER_HAS_ACTIVE_LOANS`: Has associated loans

---

## 3. LOAN TYPES API

### 3.1 GET /loan-types
**Description**: List all loan types.

**Query Parameters**:
- `isActive`: Filter by active status (`true`, `false`)

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "code": "LT001",
      "name": "Business Loan",
      "description": "Short-term working capital for small businesses",
      "isActive": true,
      "interestRate": 18.00,
      "minAmount": 10000.00,
      "maxAmount": 500000.00,
      "minTenure": 3,
      "maxTenure": 24,
      "repaymentFrequency": "monthly",
      "processingFeePercent": 2.00,
      "latePaymentPenaltyPercent": 2.00,
      "eligibleBorrowerTypes": "both",
      "createdAt": "2025-12-09T00:00:00Z"
    }
  ]
}
```

---

### 3.2 POST /loan-types
**Description**: Create a new loan type.

**Request**:
```json
{
  "name": "Micro Loan",
  "description": "Small loans for vendors",
  "isActive": true,
  "interestRate": 24.00,
  "minAmount": 5000.00,
  "maxAmount": 50000.00,
  "minTenure": 12,
  "maxTenure": 52,
  "repaymentFrequency": "weekly",
  "processingFeePercent": 1.50,
  "latePaymentPenaltyPercent": 2.50,
  "eligibleBorrowerTypes": "both"
}
```

**Validation**:
- `name`: Required, unique, 3-255 chars
- `interestRate`: Required, 0.01-99.99
- `minAmount`: Required, >= 1000
- `maxAmount`: Required, >= minAmount
- `minTenure`: Required, >= 1
- `maxTenure`: Required, >= minTenure
- `repaymentFrequency`: Required, enum (`daily`, `weekly`, `monthly`)
- `processingFeePercent`: Required, 0-10
- `eligibleBorrowerTypes`: Required, enum (`individual`, `company`, `both`)

**Response** (201 Created): Created loan type object

---

### 3.3 PUT /loan-types/:id
**Description**: Update loan type. Does not affect existing loans.

---

### 3.4 DELETE /loan-types/:id
**Description**: Delete loan type (soft delete via `isActive=false` preferred).

**Error**: `422 BUSINESS_RULE_VIOLATION` if active loans exist with this type

---

## 4. LOANS API

### 4.1 GET /loans
**Description**: List all loans with filtering.

**Query Parameters**:
- `status`: Filter by status (`active`, `closed`, `overdue`, `defaulted`, `unrecoverable`)
- `borrowerId`: Filter by borrower
- `loanTypeId`: Filter by loan type

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "loanNumber": "LN00001",
      "borrowerId": "1",
      "borrowerName": "Prakash Sharma",
      "loanTypeId": "2",
      "loanTypeName": "Daily Collection Loan",
      "principalAmount": 70000.00,
      "interestRate": 24.00,
      "tenure": 100,
      "repaymentFrequency": "daily",
      "emiAmount": 840.00,
      "totalInterest": 14000.00,
      "totalAmount": 84000.00,
      "processingFee": 1050.00,
      "netDisbursed": 68950.00,
      "disbursementDate": "2025-12-16",
      "startDate": "2025-12-17",
      "endDate": "2026-03-26",
      "status": "active",
      "totalPaid": 1680.00,
      "remainingBalance": 82320.00,
      "foreClosureType": null,
      "foreClosureDate": null,
      "foreClosureRemarks": null,
      "createdBy": "1",
      "createdAt": "2025-12-16T00:00:00Z"
    }
  ]
}
```

---

### 4.2 POST /loans
**Description**: Create a new loan (disbursement).

**Request**:
```json
{
  "borrowerId": "1",
  "loanTypeId": "2",
  "principalAmount": 75000.00,
  "disbursementDate": "2025-12-25",
  "startDate": "2025-12-26",
  "tenure": 90
}
```

**Business Rules Enforced**:
1. Borrower must exist and have status `active`
2. Loan type must exist and have `isActive=true`
3. `principalAmount` must be within loan type's min/max range
4. `tenure` must be within loan type's min/max range
5. `startDate` must be >= `disbursementDate`
6. System calculates:
   - `emiAmount` using standard EMI formula
   - `totalInterest` = (emiAmount * tenure) - principalAmount
   - `totalAmount` = emiAmount * tenure
   - `processingFee` = principalAmount * (loanType.processingFeePercent / 100)
   - `netDisbursed` = principalAmount - processingFee
   - `endDate` based on tenure and frequency
7. `borrowerName` and `loanTypeName` are denormalized from relationships
8. `interestRate` and `repaymentFrequency` copied from loan type

**Response** (201 Created): Created loan object with all calculated fields

**Error Responses**:
- `400 VALIDATION_ERROR`: Invalid input
- `404 NOT_FOUND`: Borrower or loan type not found
- `422 BORROWER_NOT_ACTIVE`: Borrower status is not active
- `422 LOAN_TYPE_INACTIVE`: Loan type is inactive
- `422 VALIDATION_ERROR`: Amount or tenure out of bounds

---

### 4.3 GET /loans/:id
**Description**: Get loan details by ID.

---

### 4.4 PUT /loans/:id
**Description**: Update loan (limited fields).

**Allowed Updates**:
- `status`: Transition to `closed`, `overdue`, `defaulted`, `unrecoverable`
- `foreClosureType`, `foreClosureDate`, `foreClosureRemarks`: When force-closing

**Forbidden Updates**:
- Cannot modify financial terms after creation
- Cannot modify calculated amounts
- Cannot reopen closed loans (except unrecoverable → active if borrower reactivated)

**Request** (force close):
```json
{
  "status": "closed",
  "foreClosureType": "full_payment",
  "foreClosureDate": "2025-12-23",
  "foreClosureRemarks": "Early settlement with discount"
}
```

**Business Rules**:
- If closing, `remainingBalance` must be 0 or `foreClosureType` must be provided
- Status transitions must be valid

**Response** (200 OK): Updated loan object

---

### 4.5 DELETE /loans/:id
**Description**: Not allowed - loans are immutable records.

**Response**: `405 Method Not Allowed`

---

## 5. COLLECTIONS API

### 5.1 GET /collections
**Description**: List all collection records.

**Query Parameters**:
- `loanId`: Filter by loan
- `borrowerId`: Filter by borrower
- `collectionDate`: Filter by date (format: YYYY-MM-DD)
- `isRealized`: Filter by realization status (`true`, `false`)

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "collectionNumber": "COL00001",
      "loanId": "1",
      "loanNumber": "LN00001",
      "borrowerId": "1",
      "borrowerName": "Prakash Sharma",
      "borrowerPhone": "9876543214",
      "collectionDate": "2025-12-17",
      "payDate": "2025-12-17",
      "installmentNumber": 1,
      "expectedAmount": 840.00,
      "collectedAmount": 840.00,
      "balanceAmount": 0.00,
      "paymentMode": "cash",
      "repaymentMethodId": "1",
      "transactionId": null,
      "realizationDate": null,
      "isRealized": true,
      "remarks": null,
      "createdAt": "2025-12-17T00:00:00Z",
      "createdBy": "1"
    }
  ]
}
```

---

### 5.2 POST /collections
**Description**: Record a new collection/repayment.

**Request**:
```json
{
  "loanId": "1",
  "collectionDate": "2025-12-23",
  "payDate": "2025-12-23",
  "installmentNumber": 3,
  "expectedAmount": 840.00,
  "collectedAmount": 840.00,
  "paymentMode": "upi",
  "repaymentMethodId": "2",
  "transactionId": "UPI202512231230",
  "remarks": null
}
```

**Business Rules**:
1. Loan must exist and not be `closed` or `unrecoverable`
2. `collectedAmount` must be > 0
3. `balanceAmount` = expectedAmount - collectedAmount (auto-calculated)
4. If `paymentMode` = `cash`:
   - `isRealized` = true
   - `realizationDate` = null
5. If `paymentMode` != `cash`:
   - `isRealized` = false
   - `realizationDate` = collectionDate + repaymentMethod.expectedRealizationDays
6. After insert, triggers update to loan:
   - `totalPaid` += collectedAmount
   - `remainingBalance` = totalAmount - totalPaid
   - If `remainingBalance` <= 0, `status` = `closed`
7. `borrowerName`, `borrowerPhone`, `loanNumber` denormalized from relationships

**Response** (201 Created): Created collection object

**Error Responses**:
- `400 VALIDATION_ERROR`: Invalid input
- `404 NOT_FOUND`: Loan not found
- `422 LOAN_ALREADY_CLOSED`: Cannot add collection to closed loan

---

### 5.3 GET /collections/:id
**Description**: Get collection details by ID.

---

### 5.4 PUT /collections/:id, DELETE /collections/:id
**Description**: Not allowed - collections are immutable audit records.

**Response**: `405 Method Not Allowed`

---

## 6. STAFF API

### 6.1 GET /staff
**Description**: List all staff members.

**Query Parameters**:
- `status`: Filter by status (`active`, `inactive`, `suspended`)
- `role`: Filter by role

**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "employeeCode": "EMP001",
      "fullName": "Ravi Kumar",
      "role": "field_officer",
      "phone": "9876543211",
      "email": "ravi@microfinance.com",
      "address": "Chennai",
      "city": "Chennai",
      "landline": null,
      "joiningDate": "2024-01-15",
      "status": "active",
      "username": null,
      "mustChangePassword": true,
      "createdAt": "2024-01-15T00:00:00Z"
    }
  ]
}
```

---

### 6.2 POST /staff
**Description**: Create new staff member.

**Request**:
```json
{
  "fullName": "Arun Patel",
  "role": "field_officer",
  "phone": "9123456780",
  "email": "arun@microfinance.com",
  "address": "Salem",
  "city": "Salem",
  "joiningDate": "2025-12-25",
  "status": "active"
}
```

**Validation**:
- `phone`: Required, unique, 10 digits
- `email`: Required, unique, valid format
- `role`: Required, enum (`admin`, `manager`, `field_officer`, `accountant`)

**Response** (201 Created): Created staff object

---

### 6.3 PUT /staff/:id
**Description**: Update staff information.

---

### 6.4 DELETE /staff/:id
**Description**: Soft delete (set status=inactive). Cannot delete if staff created any loans/collections.

---

## 7. REPAYMENT METHODS API

### 7.1 GET /repayment-methods
**Description**: List all payment methods.

**Query Parameters**:
- `isActive`: Filter active methods
- `type`: Filter by type

---

### 7.2 POST /repayment-methods
**Description**: Create new payment method.

**Request**:
```json
{
  "name": "Axis Bank Transfer",
  "type": "bank_transfer",
  "receivingBank": "Axis Bank",
  "accountNumber": "123456789012",
  "ifscCode": "UTIB0000123",
  "branchLocation": "Chennai T Nagar",
  "expectedRealizationDays": 1,
  "isActive": true
}
```

**Business Rules**:
- If `type` = `bank_transfer` or `cheque`, `receivingBank` and `accountNumber` required
- `ifscCode` must match format `AAAA0AAAAAA`

---

### 7.3 PUT /repayment-methods/:id, DELETE /repayment-methods/:id
**Description**: Update or soft-delete payment method.

---

## 8. UTILITY ENDPOINTS

### 8.1 POST /calculate-emi
**Description**: Calculate EMI for given loan parameters.

**Request**:
```json
{
  "principalAmount": 75000.00,
  "interestRate": 24.00,
  "tenure": 90,
  "repaymentFrequency": "daily"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "emiAmount": 1000.25,
    "totalInterest": 15022.50,
    "totalAmount": 90022.50,
    "effectiveAnnualRate": 26.82
  }
}
```

---

### 8.2 GET /stats
**Description**: Get dashboard statistics.

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "totalBorrowers": 127,
    "activeLoans": 89,
    "totalDisbursed": 12500000.00,
    "totalCollected": 8340000.00,
    "todayCollection": 125000.00,
    "overdueAmount": 450000.00,
    "unrecoverableAmount": 230000.00,
    "unrecoverableLoans": 3,
    "collectionRate": 66.72,
    "pendingInstallments": 1234,
    "unrealizedAmount": 85000.00
  }
}
```

---

## 9. ERROR HANDLING EXAMPLES

**Validation Error**:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Phone number must be exactly 10 digits",
    "field": "phone",
    "details": {
      "value": "98765432",
      "expected": "10 digits"
    }
  },
  "meta": {
    "timestamp": "2025-12-23T10:30:00Z"
  }
}
```

**Business Rule Violation**:
```json
{
  "success": false,
  "error": {
    "code": "BORROWER_HAS_ACTIVE_LOANS",
    "message": "Cannot delete borrower. They have 2 active loan(s). Please close all loans before deleting.",
    "details": {
      "borrowerId": "1",
      "activeLoansCount": 2
    }
  }
}
```

---

## 10. IMPLEMENTATION CHECKLIST

- [ ] All endpoints return standardized response structure
- [ ] All business rules validated in backend
- [ ] All error codes defined and documented
- [ ] All field names match canonical schema (camelCase in JSON)
- [ ] All date fields use ISO 8601 format
- [ ] All numeric fields use consistent precision
- [ ] All enum values validated against canonical list
- [ ] All foreign key relationships verified before insert
- [ ] All calculated fields computed server-side
- [ ] Frontend cannot override any business logic
- [ ] Test suite covers all endpoints
- [ ] API documentation auto-generated from code

---

**END OF API CONTRACT SPECIFICATION**
