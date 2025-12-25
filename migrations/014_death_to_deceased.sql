-- Migration 014: Rename 'death' to 'deceased' in foreclosure status
-- This migration updates all existing records and ensures consistency

-- Update borrowers table
UPDATE borrowers 
SET foreclosure_status = 'deceased' 
WHERE foreclosure_status = 'death';

-- Update loans table
UPDATE loans 
SET foreclosure_status = 'deceased' 
WHERE foreclosure_status = 'death';

UPDATE loans 
SET foreclosure_type = 'deceased' 
WHERE foreclosure_type = 'death';

-- Update column comments
COMMENT ON COLUMN borrowers.foreclosure_status IS 'Status: active, deceased, missing, absconded, defaulted, other';
COMMENT ON COLUMN loans.foreclosure_type IS 'Type: deceased, missing, full_payment, other';
