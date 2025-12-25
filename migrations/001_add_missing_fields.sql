-- Migration to add missing borrower fields for production
-- Run this migration: docker exec microfinance-db psql -U microfinance -d microfinance_db -f /path/to/migration_001_borrower_fields.sql

-- Add missing borrower fields
ALTER TABLE borrowers
ADD COLUMN IF NOT EXISTS father_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS landline VARCHAR(15),
ADD COLUMN IF NOT EXISTS borrower_type VARCHAR(20) DEFAULT 'individual',
ADD COLUMN IF NOT EXISTS gst_number VARCHAR(20),
ADD COLUMN IF NOT EXISTS primary_contact_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS primary_contact_govt_id VARCHAR(50),
ADD COLUMN IF NOT EXISTS primary_contact_pan VARCHAR(20),
ADD COLUMN IF NOT EXISTS fore_closure_status VARCHAR(20),
ADD COLUMN IF NOT EXISTS fore_closure_remarks TEXT,
ADD COLUMN IF NOT EXISTS fore_closure_date DATE;

-- Add missing loan fields
ALTER TABLE loans
ADD COLUMN IF NOT EXISTS fore_closure_type VARCHAR(20),
ADD COLUMN IF NOT EXISTS fore_closure_remarks TEXT,
ADD COLUMN IF NOT EXISTS fore_closure_date DATE;

-- Add index for foreclosure queries
CREATE INDEX IF NOT EXISTS idx_borrowers_foreclosure ON borrowers(fore_closure_status);
CREATE INDEX IF NOT EXISTS idx_loans_foreclosure ON loans(fore_closure_type);

-- Update existing records to have borrower_type
UPDATE borrowers SET borrower_type = 'individual' WHERE borrower_type IS NULL;

COMMENT ON COLUMN borrowers.borrower_type IS 'Type: individual, company';
COMMENT ON COLUMN borrowers.fore_closure_status IS 'Status: active, deceased, missing, absconded, defaulted, other';
COMMENT ON COLUMN loans.fore_closure_type IS 'Type: deceased, missing, full_payment, other';
