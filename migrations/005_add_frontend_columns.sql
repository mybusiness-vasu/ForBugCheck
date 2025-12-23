-- ================================================================
-- DATABASE MIGRATION: Add missing columns to align with frontend
-- Run this inside the Docker container:
-- docker exec -e PGPASSWORD=microfinance123 microfinance-all-in-one psql -h localhost -U microfinance -d microfinance_db -f /path/to/migrate.sql
-- ================================================================

-- ============================================================
-- TABLE: borrowers - Add missing columns
-- ============================================================

-- Add borrower_type if not exists
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS borrower_type VARCHAR(20) DEFAULT 'individual';

-- Add father_name if not exists  
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS father_name VARCHAR(255);

-- Add landline if not exists
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS landline VARCHAR(20);

-- Add gst_number if not exists
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS gst_number VARCHAR(20);

-- Add primary_contact_name if not exists
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS primary_contact_name VARCHAR(255);

-- Add primary_contact_govt_id if not exists
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS primary_contact_govt_id VARCHAR(50);

-- Add primary_contact_pan if not exists
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS primary_contact_pan VARCHAR(20);

-- Add status if not exists
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';

-- Add status_remarks if not exists
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS status_remarks TEXT;

-- Add status_date if not exists  
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS status_date DATE;

-- Add foreclosure_status if not exists (frontend uses this)
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS foreclosure_status VARCHAR(20) DEFAULT 'none';

-- Add foreclosure_remarks if not exists (frontend uses this)
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS foreclosure_remarks TEXT;

-- Make columns nullable that were previously required
ALTER TABLE borrowers ALTER COLUMN display_name DROP NOT NULL;
ALTER TABLE borrowers ALTER COLUMN gender DROP NOT NULL;
ALTER TABLE borrowers ALTER COLUMN address DROP NOT NULL;
ALTER TABLE borrowers ALTER COLUMN city DROP NOT NULL;
ALTER TABLE borrowers ALTER COLUMN state DROP NOT NULL;
ALTER TABLE borrowers ALTER COLUMN pin_code DROP NOT NULL;

-- ============================================================
-- TABLE: staff - Add missing columns
-- ============================================================

ALTER TABLE staff ADD COLUMN IF NOT EXISTS landline VARCHAR(20);
ALTER TABLE staff ADD COLUMN IF NOT EXISTS city VARCHAR(100);

-- ============================================================
-- TABLE: repayment_methods - Add missing columns
-- ============================================================

ALTER TABLE repayment_methods ADD COLUMN IF NOT EXISTS ifsc_code VARCHAR(20);

-- ============================================================
-- Verify changes
-- ============================================================
SELECT 'Migration completed successfully!' as status;
