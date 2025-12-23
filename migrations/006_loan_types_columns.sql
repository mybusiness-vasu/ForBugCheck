-- Migration: Add missing columns to loan_types table
-- These columns are required by the frontend and backend

-- Add borrower_type column (individual or business)
ALTER TABLE loan_types 
ADD COLUMN IF NOT EXISTS borrower_type VARCHAR(20) DEFAULT 'individual';

-- Add late_payment_penalty column (penalty rate percentage)
ALTER TABLE loan_types 
ADD COLUMN IF NOT EXISTS late_payment_penalty NUMERIC(5,2) DEFAULT 0;

-- Verify the changes
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'loan_types' 
ORDER BY ordinal_position;
