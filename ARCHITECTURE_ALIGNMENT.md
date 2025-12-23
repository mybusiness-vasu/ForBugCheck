# System Architecture Alignment & Consistency Report

## Executive Summary

This document establishes the canonical business domain model and defines the single source of truth for the microfinance management system. All layers (Database → Backend → Frontend) must conform to these definitions.

**Status**: CRITICAL INCONSISTENCIES IDENTIFIED - Immediate action required

---

## 1. CANONICAL BUSINESS DOMAIN MODEL

### 1.1 Core Business Entities

#### BORROWER Entity
**Purpose**: Represents individuals or companies that borrow money from the microfinance institution.

**Canonical Fields**:
```typescript
{
  // Identity (System-Generated)
  id: string (SERIAL PRIMARY KEY)
  code: string (UNIQUE, NOT NULL, Format: BORnnn)
  createdAt: timestamp (DEFAULT CURRENT_TIMESTAMP)
  createdBy: string (NOT NULL, Foreign Key → staff.id)
  
  // Basic Information (Required for ALL)
  fullName: string (NOT NULL, 2-255 chars)
  displayName: string (NOT NULL, 1-100 chars)
  borrowerType: enum<'individual' | 'company'> (NOT NULL, DEFAULT 'individual')
  phone: string (NOT NULL, UNIQUE, exactly 10 digits)
  address: string (NOT NULL, 10-500 chars)
  city: string (NOT NULL, 2-100 chars)
  state: string (NOT NULL, 2-100 chars)
  pinCode: string (NOT NULL, exactly 6 digits)
  
  // Individual-Specific Fields (Required if borrowerType='individual')
  fatherName: string | null (2-255 chars)
  gender: enum<'male' | 'female' | 'other'> | null
  govtId: string (NOT NULL, Aadhaar format: xxxx-xxxx-xxxx)
  pan: string (NOT NULL, Format: AAAAAnnnnA)
  
  // Company-Specific Fields (Required if borrowerType='company')
  gstNumber: string | null (Format: nnAAAAAnnnnAnZn)
  primaryContactName: string | null (2-255 chars)
  primaryContactGovtId: string | null
  primaryContactPan: string | null
  
  // Optional Fields
  landline: string | null (6-11 digits)
  email: string | null (valid email format)
  
  // Lifecycle Status
  status: enum<'active' | 'deceased' | 'missing' | 'absconded' | 'defaulted'> (NOT NULL, DEFAULT 'active')
  statusRemarks: string | null (max 1000 chars)
  statusDate: date | null
}
```

**Business Rules**:
1. Phone number must be unique across all borrowers
2. Code is auto-generated and immutable
3. If borrowerType='individual', gender and fatherName are required
4. If borrowerType='company', gstNumber and primaryContactName are required
5. When status changes to 'deceased' or 'missing', all active loans must be marked 'unrecoverable'
6. Borrower cannot be deleted if any loans exist (active or closed)
7. Email must be unique if provided

**State Transitions**:
```
active → deceased (one-way, triggers loan closure)
active → missing (one-way, triggers loan closure)
active → absconded (reversible)
active → defaulted (reversible)
```

---

#### LOAN_TYPE Entity
**Purpose**: Defines loan products offered by the institution.

**Canonical Fields**:
```typescript
{
  // Identity
  id: string (SERIAL PRIMARY KEY)
  code: string (UNIQUE, NOT NULL, Format: LTnnn)
  createdAt: timestamp (DEFAULT CURRENT_TIMESTAMP)
  
  // Basic Information
  name: string (NOT NULL, UNIQUE, 3-255 chars)
  description: string | null (max 1000 chars)
  isActive: boolean (NOT NULL, DEFAULT true)
  
  // Financial Terms
  interestRate: decimal(5,2) (NOT NULL, 0.01-99.99, annual %)
  minAmount: decimal(15,2) (NOT NULL, >= 1000)
  maxAmount: decimal(15,2) (NOT NULL, >= minAmount)
  minTenure: integer (NOT NULL, >= 1)
  maxTenure: integer (NOT NULL, >= minTenure)
  repaymentFrequency: enum<'daily' | 'weekly' | 'monthly'> (NOT NULL)
  processingFeePercent: decimal(5,2) (NOT NULL, 0-10, % of principal)
  
  // Penalties
  latePaymentPenaltyPercent: decimal(5,2) (NOT NULL, DEFAULT 2, % of EMI)
  
  // Eligibility
  eligibleBorrowerTypes: enum<'individual' | 'company' | 'both'> (NOT NULL, DEFAULT 'both')
}
```

**Business Rules**:
1. Interest rate is annual; EMI calculation converts to periodic rate
2. Processing fee is calculated as (principal * processingFeePercent / 100)
3. Late payment penalty applies per day after due date
4. Inactive loan types cannot be selected for new loans but existing loans remain valid
5. Code is auto-generated and immutable

---

#### LOAN Entity
**Purpose**: Represents a specific loan disbursed to a borrower.

**Canonical Fields**:
```typescript
{
  // Identity
  id: string (SERIAL PRIMARY KEY)
  loanNumber: string (UNIQUE, NOT NULL, Format: LNnnnnn)
  createdAt: timestamp (DEFAULT CURRENT_TIMESTAMP)
  createdBy: string (NOT NULL, Foreign Key → staff.id)
  
  // Relationships (Immutable after creation)
  borrowerId: string (NOT NULL, Foreign Key → borrowers.id, ON DELETE RESTRICT)
  borrowerName: string (NOT NULL, denormalized for reporting)
  loanTypeId: string (NOT NULL, Foreign Key → loan_types.id, ON DELETE RESTRICT)
  loanTypeName: string (NOT NULL, denormalized for reporting)
  
  // Financial Terms (Immutable after creation)
  principalAmount: decimal(15,2) (NOT NULL, > 0)
  interestRate: decimal(5,2) (NOT NULL, annual %)
  tenure: integer (NOT NULL, number of installments)
  repaymentFrequency: enum<'daily' | 'weekly' | 'monthly'> (NOT NULL)
  
  // Calculated Amounts (System-Calculated, Immutable)
  emiAmount: decimal(15,2) (NOT NULL, calculated by EMI formula)
  totalInterest: decimal(15,2) (NOT NULL, = totalAmount - principalAmount)
  totalAmount: decimal(15,2) (NOT NULL, = emiAmount * tenure)
  processingFee: decimal(15,2) (NOT NULL, calculated from loan type)
  netDisbursed: decimal(15,2) (NOT NULL, = principalAmount - processingFee)
  
  // Dates (Immutable after creation)
  disbursementDate: date (NOT NULL)
  startDate: date (NOT NULL, first EMI due date)
  endDate: date (NOT NULL, calculated based on tenure + frequency)
  
  // Runtime State (Mutable)
  status: enum<'active' | 'closed' | 'overdue' | 'defaulted' | 'unrecoverable'> (NOT NULL, DEFAULT 'active')
  totalPaid: decimal(15,2) (NOT NULL, DEFAULT 0, updated by collections)
  remainingBalance: decimal(15,2) (NOT NULL, = totalAmount - totalPaid)
  
  // Foreclosure Information (Optional, set when loan is force-closed)
  foreClosureType: enum<'full_payment' | 'borrower_deceased' | 'borrower_missing' | 'settlement' | 'writeoff'> | null
  foreClosureDate: date | null
  foreClosureRemarks: string | null (max 1000 chars)
}
```

**Business Rules**:
1. Loan cannot be created if borrower status is not 'active'
2. Loan amount must be within loan type's min/max bounds
3. Tenure must be within loan type's min/max bounds
4. EMI formula: `EMI = P * r * (1+r)^n / ((1+r)^n - 1)` where r = periodic rate, n = tenure
5. Status transitions:
   - `active → closed` when remainingBalance <= 0
   - `active → overdue` when payment is X days late (automated)
   - `overdue → active` when payment is made
   - `overdue → defaulted` when Y days overdue
   - `defaulted → unrecoverable` when borrower is deceased/missing
   - `any → closed` (foreclosure with remarks)
6. Loan number is auto-generated and immutable
7. Once closed, loan cannot be reopened (except unrecoverable → active if borrower status changes)

---

#### COLLECTION Entity
**Purpose**: Records individual repayment transactions against loans.

**Canonical Fields**:
```typescript
{
  // Identity
  id: string (SERIAL PRIMARY KEY)
  collectionNumber: string (UNIQUE, NOT NULL, Format: COLnnnnn)
  createdAt: timestamp (DEFAULT CURRENT_TIMESTAMP)
  createdBy: string (NOT NULL, Foreign Key → staff.id)
  
  // Relationships (Immutable)
  loanId: string (NOT NULL, Foreign Key → loans.id, ON DELETE RESTRICT)
  loanNumber: string (NOT NULL, denormalized)
  borrowerId: string (NOT NULL, Foreign Key → borrowers.id, ON DELETE RESTRICT)
  borrowerName: string (NOT NULL, denormalized)
  borrowerPhone: string | null (denormalized)
  
  // Payment Details (Immutable after creation)
  collectionDate: date (NOT NULL, date collection was made)
  payDate: date (NOT NULL, which EMI installment this pays)
  installmentNumber: integer (NOT NULL, >= 1)
  expectedAmount: decimal(15,2) (NOT NULL, = loan.emiAmount)
  collectedAmount: decimal(15,2) (NOT NULL, > 0, actual amount received)
  balanceAmount: decimal(15,2) (NOT NULL, DEFAULT 0, = expectedAmount - collectedAmount)
  
  // Payment Method
  paymentMode: enum<'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'other'> (NOT NULL)
  repaymentMethodId: string | null (Foreign Key → repayment_methods.id)
  transactionId: string | null (for digital payments)
  
  // Realization (for non-cash payments)
  realizationDate: date | null (when funds are actually received)
  isRealized: boolean (NOT NULL, DEFAULT true for cash, DEFAULT false for others)
  
  // Additional
  remarks: string | null (max 500 chars)
}
```

**Business Rules**:
1. Collection number is auto-generated and immutable
2. Collections are immutable once created (no updates/deletes)
3. collectedAmount must be > 0
4. After insert, triggers update to loan.totalPaid and loan.remainingBalance
5. If realizationDate > CURRENT_DATE, amount is "unrealized" (pending clearance)
6. Cash payments are realized immediately (realizationDate = collectionDate)
7. Cannot create collection for closed/unrecoverable loans

---

#### STAFF Entity
**Purpose**: Represents employees who operate the system.

**Canonical Fields**:
```typescript
{
  // Identity
  id: string (SERIAL PRIMARY KEY)
  employeeCode: string (UNIQUE, NOT NULL, Format: EMPnnn)
  createdAt: timestamp (DEFAULT CURRENT_TIMESTAMP)
  
  // Basic Information
  fullName: string (NOT NULL, 2-255 chars)
  role: enum<'admin' | 'manager' | 'field_officer' | 'accountant'> (NOT NULL)
  phone: string (NOT NULL, UNIQUE, exactly 10 digits)
  email: string (NOT NULL, UNIQUE, valid email)
  address: string | null
  city: string | null
  
  // Employment
  joiningDate: date (NOT NULL)
  status: enum<'active' | 'inactive' | 'suspended'> (NOT NULL, DEFAULT 'active')
  
  // Authentication (Future)
  username: string | null (UNIQUE)
  passwordHash: string | null
  mustChangePassword: boolean (DEFAULT true)
}
```

**Business Rules**:
1. Employee code is auto-generated and immutable
2. Only 'active' staff can create loans, collections, or borrowers
3. Email and phone must be unique
4. Role determines permissions (to be implemented)

---

#### REPAYMENT_METHOD Entity
**Purpose**: Defines payment channels and their realization terms.

**Canonical Fields**:
```typescript
{
  // Identity
  id: string (SERIAL PRIMARY KEY)
  createdAt: timestamp (DEFAULT CURRENT_TIMESTAMP)
  createdBy: string (NOT NULL, Foreign Key → staff.id)
  
  // Basic Information
  name: string (NOT NULL, UNIQUE, 3-255 chars)
  type: enum<'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'custom'> (NOT NULL)
  isActive: boolean (NOT NULL, DEFAULT true)
  
  // Bank Details (Required for bank_transfer/cheque)
  receivingBank: string | null
  accountNumber: string | null
  ifscCode: string | null
  branchLocation: string | null
  
  // Realization
  expectedRealizationDays: integer (NOT NULL, DEFAULT 0, 0 for instant, 1+ for delayed)
}
```

**Business Rules**:
1. Cash and UPI have expectedRealizationDays = 0
2. Bank transfers typically 1 day, cheques 2-3 days
3. Inactive methods cannot be selected for new collections
4. Name must be unique

---

## 2. CRITICAL INCONSISTENCIES IDENTIFIED

### 2.1 Field Name Mismatches

| Entity | Database Column | TypeScript Type | Backend API | Status |
|--------|----------------|-----------------|-------------|---------|
| Borrower | `fore_closure_status` | `foreClosureStatus` | `foreClosureStatus` | ❌ Should be `status` |
| Borrower | `fore_closure_remarks` | `foreClosureRemarks` | `foreClosureRemarks` | ❌ Should be `statusRemarks` |
| Borrower | Missing | Missing | Missing | ❌ Need `status_date` |
| Borrower | Missing | `borrowerType` | `borrowerType` | ❌ Missing from DB schema |
| Borrower | Missing | `fatherName` | `fatherName` | ❌ Missing from DB schema |
| Borrower | Missing | `landline` | `landline` | ❌ Missing from DB schema |
| LoanType | Missing | `latePaymentPenalty` | Missing | ❌ Missing from DB and backend |
| LoanType | Missing | `borrowerType` | Missing | ❌ Missing from DB and backend |
| LoanType | Missing | `code` | Missing | ❌ Missing from all layers |
| LoanType | Missing | `isActive` | Missing | ❌ Missing from all layers |
| Loan | Missing | `foreClosureType` | Missing | ❌ Exists in migration but not in init.sql |
| Loan | Missing | `foreClosureRemarks` | Missing | ❌ Exists in migration but not in init.sql |
| Loan | Missing | `foreClosureDate` | Missing | ❌ Exists in migration but not in init.sql |
| Collection | Missing | `repaymentMethodId` | Missing | ❌ Missing from all layers |
| Collection | Missing | `isRealized` | Missing | ❌ Missing from all layers |
| Collection | Missing | `created_by` | Missing | ❌ Missing from DB |
| Staff | `landline` | Missing | Missing | ❌ Frontend has it, DB/backend don't |
| Staff | `city` | Missing | Missing | ❌ Frontend has it, DB/backend don't |
| RepaymentMethod | Missing | `ifscCode` | Missing | ❌ Frontend has it, DB/backend don't |

### 2.2 Data Type Mismatches

| Field | Database | TypeScript | Issue |
|-------|----------|------------|-------|
| Borrower.phone | VARCHAR(20) | string | ✓ OK but needs CHECK constraint (10 digits) |
| Borrower.pinCode | VARCHAR(10) | string | ✓ OK but needs CHECK constraint (6 digits) |
| LoanType.processingFee | DECIMAL(5,2) | number | ❌ Should be percentage, not absolute value |
| Loan.status | VARCHAR(20) | enum | ❌ Should be CHECK constraint in DB |

### 2.3 Missing Constraints

**Database Layer**:
- No CHECK constraints for enums (status, gender, repaymentFrequency, etc.)
- No CHECK constraints for phone (10 digits), pinCode (6 digits)
- No CHECK constraints for amount validations (> 0)
- Missing UNIQUE constraint on borrowers.phone
- Missing UNIQUE constraint on staff.email
- Missing NOT NULL on required fields
- No foreign key for createdBy fields

### 2.4 Business Logic Violations

**Frontend Issues**:
1. Borrowers.tsx has form validation logic that should be in backend
2. DataContext calculates EMI - should call backend API
3. Frontend determines borrower eligibility to delete - should be backend decision

**Backend Issues**:
1. DELETE /borrowers/:id checks for active loans but doesn't use proper enum check (`status != 'closed'` vs `status = 'active'`)
2. No validation that borrower exists before creating loan
3. No validation that loan type is active before creating loan
4. PUT /loans/:id allows partial updates without business rule validation
5. EMI calculation not exposed as backend API

**Database Issues**:
1. Demo data has invalid statuses (e.g., 'unrecoverable' not defined in schema)
2. No triggers to auto-update loan status based on overdue logic
3. No triggers to enforce borrower-loan state consistency

### 2.5 Error Response Inconsistencies

Currently:
- Some endpoints return `{ error: "message" }`
- Some throw without catching
- No standardized error codes
- Frontend shows success toast even when backend returns 400 error

Should be:
```typescript
{
  success: boolean
  data?: T
  error?: {
    code: string // e.g., "BORROWER_HAS_ACTIVE_LOANS"
    message: string // Human-readable
    details?: any
  }
}
```

---

## 3. ALIGNMENT ROADMAP

### Phase 1: Database Schema Alignment (IMMEDIATE)
1. Create canonical schema SQL file
2. Create migration to add missing columns
3. Add all CHECK constraints
4. Add missing foreign keys
5. Add UNIQUE constraints
6. Add database-level enums or CHECK constraints
7. Create triggers for auto-calculations

### Phase 2: Backend API Alignment (HIGH PRIORITY)
1. Define explicit API contract document
2. Standardize error response format
3. Add comprehensive input validation
4. Implement business rule enforcement in backend
5. Remove any business logic from frontend
6. Add dedicated EMI calculation endpoint
7. Ensure all endpoints return consistent response structure

### Phase 3: Frontend Alignment (MEDIUM PRIORITY)
1. Remove all business logic from DataContext
2. Remove frontend-only calculations
3. Bind forms 1:1 to API contracts
4. Consume backend errors without reinterpretation
5. Remove duplicate validations (keep only UX-level)

### Phase 4: Verification & Testing (BEFORE PRODUCTION)
1. Create test suite for API contracts
2. Verify database constraints
3. End-to-end testing of state transitions
4. Performance testing
5. Security audit

---

## 4. NEXT STEPS

**Immediate Actions Required**:
1. ✅ Review and approve this document
2. ⬜ Execute Phase 1 - Database migration
3. ⬜ Execute Phase 2 - Backend standardization
4. ⬜ Execute Phase 3 - Frontend cleanup
5. ⬜ Execute Phase 4 - Verification

**Estimated Timeline**:
- Phase 1: 2-4 hours
- Phase 2: 1-2 days
- Phase 3: 1 day
- Phase 4: 1-2 days

**Total**: 3-5 business days for complete alignment

---

## 5. BREAKING CHANGES LOG

This section will be updated as changes are implemented.

**Version**: Pre-Alignment Baseline
**Date**: December 23, 2025
**Status**: Audit Complete, Implementation Pending

