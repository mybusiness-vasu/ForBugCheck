-- Migration to add all fields used in frontend forms
-- Generated based on frontend TypeScript types and form usage

-- =====================================================
-- BORROWERS TABLE - Add missing fields
-- =====================================================
ALTER TABLE borrowers 
  ADD COLUMN IF NOT EXISTS father_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS borrower_type VARCHAR(20) DEFAULT 'individual',
  ADD COLUMN IF NOT EXISTS landline VARCHAR(20),
  ADD COLUMN IF NOT EXISTS gst_number VARCHAR(50),
  ADD COLUMN IF NOT EXISTS primary_contact_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS primary_contact_govt_id VARCHAR(50),
  ADD COLUMN IF NOT EXISTS primary_contact_pan VARCHAR(20),
  ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS status_remarks TEXT,
  ADD COLUMN IF NOT EXISTS status_date DATE,
  ADD COLUMN IF NOT EXISTS foreclosure_status VARCHAR(20),
  ADD COLUMN IF NOT EXISTS foreclosure_remarks TEXT;

-- =====================================================
-- LOAN_TYPES TABLE - Add missing fields
-- =====================================================
ALTER TABLE loan_types
  ADD COLUMN IF NOT EXISTS borrower_type VARCHAR(20) DEFAULT 'individual',
  ADD COLUMN IF NOT EXISTS late_payment_penalty DECIMAL(5,2) DEFAULT 0;

-- =====================================================
-- STAFF TABLE - Add missing fields  
-- =====================================================
ALTER TABLE staff
  ADD COLUMN IF NOT EXISTS landline VARCHAR(20),
  ADD COLUMN IF NOT EXISTS city VARCHAR(100);

-- =====================================================
-- REPAYMENT_METHODS TABLE - Add missing fields
-- =====================================================
ALTER TABLE repayment_methods
  ADD COLUMN IF NOT EXISTS ifsc_code VARCHAR(20);

-- =====================================================
-- COLLECTIONS TABLE - Add missing fields
-- =====================================================
-- Check if collections table exists and has all needed fields
ALTER TABLE collections
  ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(100),
  ADD COLUMN IF NOT EXISTS realization_date DATE,
  ADD COLUMN IF NOT EXISTS repayment_method_id INTEGER REFERENCES repayment_methods(id),
  ADD COLUMN IF NOT EXISTS remarks TEXT;

-- =====================================================
-- LOANS TABLE - Add foreclosure fields if missing
-- =====================================================
ALTER TABLE loans
  ADD COLUMN IF NOT EXISTS foreclosure_type VARCHAR(20),
  ADD COLUMN IF NOT EXISTS foreclosure_date DATE,
  ADD COLUMN IF NOT EXISTS foreclosure_remarks TEXT;

-- =====================================================
-- Create indexes for performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_borrowers_status ON borrowers(status);
CREATE INDEX IF NOT EXISTS idx_borrowers_foreclosure_status ON borrowers(foreclosure_status);
CREATE INDEX IF NOT EXISTS idx_loan_types_borrower_type ON loan_types(borrower_type);
CREATE INDEX IF NOT EXISTS idx_collections_repayment_method ON collections(repayment_method_id);
CREATE INDEX IF NOT EXISTS idx_loans_foreclosure_type ON loans(foreclosure_type);
