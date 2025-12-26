-- Migration: Change collection number prefix from COL to CL and support 10,000,000 unique collections
-- Date: December 26, 2025
-- Version: 11.17
--
-- Changes:
-- 1. Change collection_number column to VARCHAR(15) to support CL + 8 digits (CL00000001 to CL10000000)
-- 2. Update trigger function to use 'CL' prefix instead of 'COL'
-- 3. Update existing collection numbers from COL to CL format

-- Step 1: Update existing collection numbers from COL to CL format
-- Extract the numeric part and reformat with CL prefix and 8 digit padding
UPDATE collections 
SET collection_number = 'CL' || LPAD(CAST(SUBSTRING(collection_number FROM 4) AS TEXT), 8, '0')
WHERE collection_number LIKE 'COL%';

-- Step 2: Alter column to support larger numbers (VARCHAR 15 for 'CL' + 8 digits)
-- This is already sufficient as VARCHAR(20) can hold 'CL' + 8 digits

-- Step 3: Drop and recreate the trigger function with new prefix
DROP TRIGGER IF EXISTS trg_collection_number ON collections;

CREATE OR REPLACE FUNCTION generate_collection_number()
RETURNS TRIGGER AS $$
DECLARE
    next_num INTEGER;
BEGIN
    IF NEW.collection_number IS NULL OR NEW.collection_number = '' THEN
        -- Get the max collection number, handling both old COL and new CL formats
        SELECT COALESCE(
            MAX(
                CASE 
                    WHEN collection_number LIKE 'CL%' THEN CAST(SUBSTRING(collection_number FROM 3) AS INTEGER)
                    WHEN collection_number LIKE 'COL%' THEN CAST(SUBSTRING(collection_number FROM 4) AS INTEGER)
                    ELSE 0
                END
            ), 0
        ) + 1 INTO next_num FROM collections;
        
        -- Check limit of 10,000,000 collections
        IF next_num > 10000000 THEN
            RAISE EXCEPTION 'Maximum collection limit (10000000) reached';
        END IF;
        
        -- Generate new collection number with CL prefix and 8 digit padding
        NEW.collection_number := 'CL' || LPAD(next_num::TEXT, 8, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
CREATE TRIGGER trg_collection_number
BEFORE INSERT ON collections
FOR EACH ROW EXECUTE FUNCTION generate_collection_number();

-- Add comment for documentation
COMMENT ON COLUMN collections.collection_number IS 'Unique collection identifier. Format: CL00000001 to CL10000000. Supports up to 10 million unique collections.';
