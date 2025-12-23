-- Migration: Add missing columns to collections table
-- These columns are required by the backend API

-- Add repayment_method_id column (foreign key to repayment_methods)
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS repayment_method_id INTEGER REFERENCES repayment_methods(id);

-- Add transaction_id column (for bank transfers, UPI etc)
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(100);

-- Add realization_date column (when the payment was realized)
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS realization_date DATE;

-- Add installment_number column (which installment this collection is for)
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS installment_number INTEGER DEFAULT 1;

-- Add expected_amount column (EMI expected)
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS expected_amount NUMERIC(15,2);

-- Add balance_amount column (shortfall or excess)
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS balance_amount NUMERIC(15,2) DEFAULT 0;

-- Add pay_date column (date of payment)
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS pay_date DATE;

-- Verify the changes
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'collections' 
ORDER BY ordinal_position;
