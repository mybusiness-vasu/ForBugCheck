-- Migration: Add Loan Type ID (code), soft delete, and enable/disable to loan_types table
-- Max 1000 loan types supported (LT0001 - LT1000)

-- Add code column for Loan Type ID
ALTER TABLE loan_types ADD COLUMN IF NOT EXISTS code VARCHAR(20) UNIQUE;

-- Add soft delete columns
ALTER TABLE loan_types ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;
ALTER TABLE loan_types ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;

-- Add is_active column for enable/disable
ALTER TABLE loan_types ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Add created_by column
ALTER TABLE loan_types ADD COLUMN IF NOT EXISTS created_by VARCHAR(50) DEFAULT '1';

-- Create index for code
CREATE INDEX IF NOT EXISTS idx_loan_types_code ON loan_types(code);

-- Generate codes for existing loan types that don't have one
DO $$
DECLARE
  rec RECORD;
  counter INT := 1;
BEGIN
  FOR rec IN SELECT id FROM loan_types WHERE code IS NULL ORDER BY id LOOP
    UPDATE loan_types SET code = 'LT' || LPAD(counter::TEXT, 4, '0') WHERE id = rec.id;
    counter := counter + 1;
  END LOOP;
END $$;

-- Make code NOT NULL after populating existing records
ALTER TABLE loan_types ALTER COLUMN code SET NOT NULL;

-- Create function to auto-generate Loan Type ID
CREATE OR REPLACE FUNCTION generate_loan_type_code()
RETURNS TRIGGER AS $$
DECLARE
  next_num INT;
BEGIN
  -- Get the next number based on MAX id
  SELECT COALESCE(MAX(id), 0) + 1 INTO next_num FROM loan_types;
  NEW.code := 'LT' || LPAD(next_num::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for auto-generating code on insert
DROP TRIGGER IF EXISTS trg_loan_type_code ON loan_types;
CREATE TRIGGER trg_loan_type_code
  BEFORE INSERT ON loan_types
  FOR EACH ROW
  WHEN (NEW.code IS NULL)
  EXECUTE FUNCTION generate_loan_type_code();
