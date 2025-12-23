-- Migration 010: Make borrower status mandatory with default 'active'
-- This migration ensures all borrowers have a status value

-- First, update any existing NULL status values to 'active'
UPDATE borrowers SET status = 'active' WHERE status IS NULL;

-- Now alter the column to be NOT NULL with default 'active'
ALTER TABLE borrowers 
  ALTER COLUMN status SET DEFAULT 'active',
  ALTER COLUMN status SET NOT NULL;

-- Add a check constraint to ensure status is one of the valid values
-- Drop existing constraint if it exists
ALTER TABLE borrowers DROP CONSTRAINT IF EXISTS borrowers_status_check;

-- Add the check constraint
ALTER TABLE borrowers 
  ADD CONSTRAINT borrowers_status_check 
  CHECK (status IN ('active', 'inactive'));

-- Add comment for documentation
COMMENT ON COLUMN borrowers.status IS 'Borrower status: active (default) or inactive. Mandatory field.';
