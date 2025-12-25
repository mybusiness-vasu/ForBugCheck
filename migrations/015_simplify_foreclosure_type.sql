-- Migration 015: Simplify foreclosure_type to only full_payment or unrecoverable
-- Also consolidate absconded into missing

-- Step 1: Update existing loans with old foreclosure types to 'unrecoverable'
UPDATE loans 
SET foreclosure_type = 'unrecoverable' 
WHERE foreclosure_type IN ('borrower_deceased', 'borrower_missing', 'settlement', 'writeoff');

-- Step 2: Update any loans with absconded borrowers
UPDATE loans l
SET foreclosure_type = 'unrecoverable'
FROM borrowers b
WHERE l.borrower_id = b.id 
AND l.foreclosure_type IS NOT NULL 
AND l.foreclosure_type != 'full_payment'
AND l.foreclosure_type != 'unrecoverable';

-- Step 3: Consolidate absconded borrowers into missing
UPDATE borrowers 
SET foreclosure_status = 'missing' 
WHERE foreclosure_status = 'absconded';

-- Step 4: Update 'other' status to 'missing' (catch-all for unknowns)
UPDATE borrowers 
SET foreclosure_status = 'missing' 
WHERE foreclosure_status = 'other';

-- Step 5: Drop old constraint if exists (for PostgreSQL)
ALTER TABLE loans DROP CONSTRAINT IF EXISTS loans_foreclosure_type_check;

-- Step 6: Add new constraint (only full_payment or unrecoverable)
ALTER TABLE loans ADD CONSTRAINT loans_foreclosure_type_check 
CHECK (foreclosure_type IS NULL OR foreclosure_type IN ('full_payment', 'unrecoverable'));

-- Step 7: Update borrowers constraint
ALTER TABLE borrowers DROP CONSTRAINT IF EXISTS borrowers_foreclosure_status_check;
ALTER TABLE borrowers ADD CONSTRAINT borrowers_foreclosure_status_check 
CHECK (foreclosure_status IS NULL OR foreclosure_status IN ('active', 'deceased', 'missing', 'defaulted'));

-- Add comments
COMMENT ON COLUMN loans.foreclosure_type IS 'full_payment = fully paid off, unrecoverable = borrower deceased/missing/absconded/defaulted';
COMMENT ON COLUMN borrowers.foreclosure_status IS 'active = normal, deceased = individual passed, missing = individual missing/absconded, defaulted = business borrower defaulted';
