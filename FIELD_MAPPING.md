# COMPLETE FIELD MAPPING - Frontend to Database

This document maps all fields from frontend forms to database columns and backend API fields.

## 1. BORROWERS
**Frontend Form Fields (17):**
- fullName → full_name
- displayName → display_name
- fatherName → father_name (NEW)
- borrowerType → borrower_type (NEW) ['individual', 'company']
- gender → gender ['male', 'female', 'other']
- phone → phone
- landline → landline (NEW)
- email → email
- govtId → govt_id
- pan → pan
- gstNumber → gst_number (NEW)
- primaryContactName → primary_contact_name (NEW)
- primaryContactGovtId → primary_contact_govt_id (NEW)
- primaryContactPan → primary_contact_pan (NEW)
- address → address
- city → city
- state → state
- pinCode → pin_code
- foreClosureStatus → foreclosure_status (NEW)
- foreClosureRemarks → foreclosure_remarks (NEW)

**Database Columns (NEW):**
- father_name VARCHAR(255)
- borrower_type VARCHAR(20) DEFAULT 'individual'
- landline VARCHAR(20)
- gst_number VARCHAR(50)
- primary_contact_name VARCHAR(255)
- primary_contact_govt_id VARCHAR(50)
- primary_contact_pan VARCHAR(20)
- status VARCHAR(20) DEFAULT 'active'
- status_remarks TEXT
- status_date DATE
- foreclosure_status VARCHAR(20)
- foreclosure_remarks TEXT

## 2. LOAN TYPES
**Frontend Form Fields (11):**
- name → name
- description → description
- borrowerType → borrower_type (NEW) ['individual', 'business']
- interestRate → interest_rate
- minAmount → min_amount
- maxAmount → max_amount
- minTenure → min_tenure
- maxTenure → max_tenure
- repaymentFrequency → repayment_frequency ['daily', 'weekly', 'monthly']
- processingFee → processing_fee
- latePaymentPenalty → late_payment_penalty (NEW)

**Database Columns (NEW):**
- borrower_type VARCHAR(20) DEFAULT 'individual'
- late_payment_penalty DECIMAL(5,2) DEFAULT 0

## 3. LOANS
**Frontend Form Fields (5 + calculated):**
- borrowerId → borrower_id
- loanTypeId → loan_type_id
- principalAmount → principal_amount
- tenure → tenure_months
- disbursementDate → disbursement_date
- foreClosureType → foreclosure_type (EXISTING)
- foreClosureDate → foreclosure_date (EXISTING)
- foreClosureRemarks → foreclosure_remarks (EXISTING)

**Status:** Already complete

## 4. STAFF
**Frontend Form Fields (10):**
- fullName → full_name
- role → role ['staff', 'admin']
- phone → phone
- landline → landline (NEW)
- email → email
- address → address
- city → city (NEW)
- joiningDate → joining_date
- status → status ['active', 'inactive']
- password → (handled separately for auth)

**Database Columns (NEW):**
- landline VARCHAR(20)
- city VARCHAR(100)

## 5. REPAYMENT METHODS
**Frontend Form Fields (7):**
- name → name
- type → type ['cash', 'upi', 'bank_transfer', 'cheque', 'custom']
- receivingBank → receiving_bank
- accountNumber → account_number
- ifscCode → ifsc_code (NEW)
- branchLocation → branch_location
- expectedRealizationDays → expected_realization_days

**Database Columns (NEW):**
- ifsc_code VARCHAR(20)

## 6. COLLECTIONS
**Frontend Form Fields (7):**
- loanId → loan_id
- collectionDate → collection_date
- collectedAmount → collected_amount
- paymentMode → payment_mode ['cash', 'upi', 'bank_transfer', 'cheque']
- repaymentMethodId → repayment_method_id (NEW)
- transactionId → transaction_id (NEW)
- realizationDate → realization_date (NEW)
- remarks → remarks (NEW)

**Database Columns (NEW):**
- repayment_method_id INTEGER REFERENCES repayment_methods(id)
- transaction_id VARCHAR(100)
- realization_date DATE
- remarks TEXT

## SUMMARY OF NEW FIELDS BY TABLE:

### BORROWERS: +12 fields
father_name, borrower_type, landline, gst_number, primary_contact_name, primary_contact_govt_id, primary_contact_pan, status, status_remarks, status_date, foreclosure_status, foreclosure_remarks

### LOAN_TYPES: +2 fields
borrower_type, late_payment_penalty

### STAFF: +2 fields
landline, city

### REPAYMENT_METHODS: +1 field
ifsc_code

### COLLECTIONS: +4 fields
repayment_method_id, transaction_id, realization_date, remarks

### LOANS: 0 new fields (foreclosure fields already exist)

**TOTAL NEW FIELDS: 21**
