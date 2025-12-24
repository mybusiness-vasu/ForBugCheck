-- Migration: Update Borrower ID format from BOR### to BR#### (max 10000)
-- This migration updates the Borrower ID format to use "BR" prefix with 4 digits
-- Note: Column is 'code' but displayed as 'Borrower ID' in UI

-- Update existing Borrower IDs from BOR### to BR####
-- Example: BOR001 -> BR0001, BOR123 -> BR0123
UPDATE borrowers 
SET code = 'BR' || LPAD(SUBSTRING(code FROM 4)::TEXT, 4, '0')
WHERE code LIKE 'BOR%';

-- Add a check constraint to ensure borrower ID doesn't exceed 10000
-- Note: This constraint is on the id column, not the code
ALTER TABLE borrowers 
DROP CONSTRAINT IF EXISTS borrowers_max_limit;

ALTER TABLE borrowers 
ADD CONSTRAINT borrowers_max_limit 
CHECK (id <= 10000);

-- Update the code column to accommodate BR + 4 digits format
-- Column is already VARCHAR(20), so no change needed

-- Verify the changes
SELECT id, code FROM borrowers ORDER BY id LIMIT 10;
