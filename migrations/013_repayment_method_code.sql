-- Migration: Add unique Method ID (code) column to repayment_methods
-- Format: RM0001 to RM9999 (max 10000 repayment methods)
-- This migration adds a human-readable unique identifier for repayment methods

-- Step 1: Add the code column (nullable initially)
ALTER TABLE repayment_methods ADD COLUMN IF NOT EXISTS code VARCHAR(20);

-- Step 2: Update existing records with generated codes
UPDATE repayment_methods 
SET code = 'RM' || LPAD(id::TEXT, 4, '0')
WHERE code IS NULL;

-- Step 3: Make the column NOT NULL and UNIQUE
ALTER TABLE repayment_methods ALTER COLUMN code SET NOT NULL;
ALTER TABLE repayment_methods ADD CONSTRAINT repayment_methods_code_unique UNIQUE (code);

-- Step 4: Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_repayment_methods_code ON repayment_methods(code);

-- Verify the migration
SELECT id, code, name, type, is_active FROM repayment_methods ORDER BY id LIMIT 10;
