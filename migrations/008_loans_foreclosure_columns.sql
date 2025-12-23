-- Migration: Add foreclosure columns to loans table
-- Required for tracking loan foreclosure status

-- Add foreclosure columns to loans table
ALTER TABLE loans 
ADD COLUMN IF NOT EXISTS foreclosure_type VARCHAR(50);

ALTER TABLE loans 
ADD COLUMN IF NOT EXISTS foreclosure_date DATE;

ALTER TABLE loans 
ADD COLUMN IF NOT EXISTS foreclosure_remarks TEXT;

-- Verify the changes
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'loans' 
ORDER BY ordinal_position;
