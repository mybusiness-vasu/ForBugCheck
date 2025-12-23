-- ================================================================
-- MIGRATION: Align Existing Database to Canonical Schema
-- Version: 1.0.0
-- Date: December 23, 2025
-- 
-- This migration brings the existing database structure into alignment
-- with the canonical schema without data loss.
-- 
-- WARNINGS:
-- - This migration adds constraints that may fail if existing data violates them
-- - Review all data before running
-- - Backup database before executing
-- ================================================================

BEGIN;

-- ============================================================
-- PHASE 1: ADD MISSING COLUMNS
-- ============================================================

-- Borrowers table
ALTER TABLE borrowers 
    ADD COLUMN IF NOT EXISTS father_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS borrower_type VARCHAR(20) DEFAULT 'individual',
    ADD COLUMN IF NOT EXISTS landline VARCHAR(11),
    ADD COLUMN IF NOT EXISTS gst_number VARCHAR(15),
    ADD COLUMN IF NOT EXISTS primary_contact_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS primary_contact_govt_id VARCHAR(20),
    ADD COLUMN IF NOT EXISTS primary_contact_pan VARCHAR(10);

-- Rename fore_closure_* to status_*
ALTER TABLE borrowers 
    RENAME COLUMN fore_closure_status TO status;
ALTER TABLE borrowers 
    RENAME COLUMN fore_closure_remarks TO status_remarks;
ALTER TABLE borrowers 
    ADD COLUMN IF NOT EXISTS status_date DATE;

-- Add updated_at
ALTER TABLE borrowers 
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Loan Types table
ALTER TABLE loan_types 
    ADD COLUMN IF NOT EXISTS code VARCHAR(20),
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS late_payment_penalty_percent DECIMAL(5,2) DEFAULT 2.00,
    ADD COLUMN IF NOT EXISTS eligible_borrower_types VARCHAR(20) DEFAULT 'both',
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Rename processing_fee to processing_fee_percent
ALTER TABLE loan_types 
    ADD COLUMN IF NOT EXISTS processing_fee_percent DECIMAL(5,2);
    
-- Copy data from old column if exists
UPDATE loan_types 
SET processing_fee_percent = processing_fee 
WHERE processing_fee_percent IS NULL AND processing_fee IS NOT NULL;

-- Loans table  
ALTER TABLE loans 
    ADD COLUMN IF NOT EXISTS foreclosure_type VARCHAR(30),
    ADD COLUMN IF NOT EXISTS foreclosure_date DATE,
    ADD COLUMN IF NOT EXISTS foreclosure_remarks TEXT,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Rename fore_closure_* columns if they exist
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='fore_closure_type') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='foreclosure_type') THEN
            ALTER TABLE loans RENAME COLUMN fore_closure_type TO foreclosure_type;
        END IF;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='fore_closure_date') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='foreclosure_date') THEN
            ALTER TABLE loans RENAME COLUMN fore_closure_date TO foreclosure_date;
        END IF;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='fore_closure_remarks') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='foreclosure_remarks') THEN
            ALTER TABLE loans RENAME COLUMN fore_closure_remarks TO foreclosure_remarks;
        END IF;
    END IF;
END $$;

-- Collections table
ALTER TABLE collections 
    ADD COLUMN IF NOT EXISTS created_by INTEGER,
    ADD COLUMN IF NOT EXISTS repayment_method_id INTEGER,
    ADD COLUMN IF NOT EXISTS is_realized BOOLEAN DEFAULT TRUE;

-- Staff table
ALTER TABLE staff 
    ADD COLUMN IF NOT EXISTS landline VARCHAR(11),
    ADD COLUMN IF NOT EXISTS city VARCHAR(100),
    ADD COLUMN IF NOT EXISTS username VARCHAR(50),
    ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255),
    ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Repayment Methods table
ALTER TABLE repayment_methods 
    ADD COLUMN IF NOT EXISTS ifsc_code VARCHAR(11),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- PHASE 2: UPDATE DEFAULT VALUES AND NULL STATUS
-- ============================================================

-- Set default borrower status
UPDATE borrowers SET status = 'active' WHERE status IS NULL;

-- Set default borrower_type
UPDATE borrowers SET borrower_type = 'individual' WHERE borrower_type IS NULL OR borrower_type = '';

-- Set loan_types is_active
UPDATE loan_types SET is_active = TRUE WHERE is_active IS NULL;

-- Set collections is_realized (cash is always realized)
UPDATE collections SET is_realized = TRUE WHERE is_realized IS NULL AND payment_mode = 'cash';
UPDATE collections SET is_realized = FALSE WHERE is_realized IS NULL AND payment_mode != 'cash' AND realization_date > CURRENT_DATE;
UPDATE collections SET is_realized = TRUE WHERE is_realized IS NULL;

-- Generate missing codes for loan_types
DO $$
DECLARE
    rec RECORD;
    counter INTEGER := 1;
BEGIN
    FOR rec IN SELECT id FROM loan_types WHERE code IS NULL OR code = '' ORDER BY id LOOP
        UPDATE loan_types 
        SET code = 'LT' || LPAD(counter::TEXT, 3, '0')
        WHERE id = rec.id;
        counter := counter + 1;
    END LOOP;
END $$;

-- ============================================================
-- PHASE 3: ADD NOT NULL CONSTRAINTS (where safe)
-- ============================================================

-- Make critical fields NOT NULL
ALTER TABLE borrowers ALTER COLUMN status SET NOT NULL;
ALTER TABLE borrowers ALTER COLUMN borrower_type SET NOT NULL;
ALTER TABLE borrowers ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE loan_types ALTER COLUMN code SET NOT NULL;
ALTER TABLE loan_types ALTER COLUMN is_active SET NOT NULL;
ALTER TABLE loan_types ALTER COLUMN processing_fee_percent SET NOT NULL;
ALTER TABLE loan_types ALTER COLUMN late_payment_penalty_percent SET NOT NULL;
ALTER TABLE loan_types ALTER COLUMN eligible_borrower_types SET NOT NULL;
ALTER TABLE loan_types ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE loans ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE collections ALTER COLUMN is_realized SET NOT NULL;

ALTER TABLE staff ALTER COLUMN updated_at SET NOT NULL;

ALTER TABLE repayment_methods ALTER COLUMN updated_at SET NOT NULL;

-- ============================================================
-- PHASE 4: ADD CHECK CONSTRAINTS
-- ============================================================

-- Borrowers constraints
ALTER TABLE borrowers DROP CONSTRAINT IF EXISTS chk_borrower_type;
ALTER TABLE borrowers ADD CONSTRAINT chk_borrower_type 
    CHECK (borrower_type IN ('individual', 'company'));

ALTER TABLE borrowers DROP CONSTRAINT IF EXISTS chk_status;
ALTER TABLE borrowers ADD CONSTRAINT chk_status 
    CHECK (status IN ('active', 'deceased', 'missing', 'absconded', 'defaulted'));

ALTER TABLE borrowers DROP CONSTRAINT IF EXISTS chk_gender;
ALTER TABLE borrowers ADD CONSTRAINT chk_gender 
    CHECK (gender IN ('male', 'female', 'other') OR gender IS NULL);

ALTER TABLE borrowers DROP CONSTRAINT IF EXISTS chk_phone_format;
ALTER TABLE borrowers ADD CONSTRAINT chk_phone_format 
    CHECK (phone ~ '^[0-9]{10}$');

ALTER TABLE borrowers DROP CONSTRAINT IF EXISTS chk_pin_code_format;
ALTER TABLE borrowers ADD CONSTRAINT chk_pin_code_format 
    CHECK (pin_code ~ '^[0-9]{6}$');

ALTER TABLE borrowers DROP CONSTRAINT IF EXISTS chk_pan_format;
ALTER TABLE borrowers ADD CONSTRAINT chk_pan_format 
    CHECK (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$');

-- Loan Types constraints
ALTER TABLE loan_types DROP CONSTRAINT IF EXISTS chk_repayment_frequency;
ALTER TABLE loan_types ADD CONSTRAINT chk_repayment_frequency 
    CHECK (repayment_frequency IN ('daily', 'weekly', 'monthly'));

ALTER TABLE loan_types DROP CONSTRAINT IF EXISTS chk_interest_rate_range;
ALTER TABLE loan_types ADD CONSTRAINT chk_interest_rate_range 
    CHECK (interest_rate >= 0.01 AND interest_rate <= 99.99);

ALTER TABLE loan_types DROP CONSTRAINT IF EXISTS chk_amount_range;
ALTER TABLE loan_types ADD CONSTRAINT chk_amount_range 
    CHECK (min_amount >= 1000.00 AND max_amount >= min_amount);

ALTER TABLE loan_types DROP CONSTRAINT IF EXISTS chk_tenure_range;
ALTER TABLE loan_types ADD CONSTRAINT chk_tenure_range 
    CHECK (min_tenure >= 1 AND max_tenure >= min_tenure);

ALTER TABLE loan_types DROP CONSTRAINT IF EXISTS chk_processing_fee_range;
ALTER TABLE loan_types ADD CONSTRAINT chk_processing_fee_range 
    CHECK (processing_fee_percent >= 0 AND processing_fee_percent <= 10.00);

ALTER TABLE loan_types DROP CONSTRAINT IF EXISTS chk_eligible_borrower_types;
ALTER TABLE loan_types ADD CONSTRAINT chk_eligible_borrower_types 
    CHECK (eligible_borrower_types IN ('individual', 'company', 'both'));

-- Loans constraints
ALTER TABLE loans DROP CONSTRAINT IF EXISTS chk_loan_status;
ALTER TABLE loans ADD CONSTRAINT chk_loan_status 
    CHECK (status IN ('active', 'closed', 'overdue', 'defaulted', 'unrecoverable'));

ALTER TABLE loans DROP CONSTRAINT IF EXISTS chk_loan_repayment_frequency;
ALTER TABLE loans ADD CONSTRAINT chk_loan_repayment_frequency 
    CHECK (repayment_frequency IN ('daily', 'weekly', 'monthly'));

ALTER TABLE loans DROP CONSTRAINT IF EXISTS chk_foreclosure_type;
ALTER TABLE loans ADD CONSTRAINT chk_foreclosure_type 
    CHECK (foreclosure_type IN ('full_payment', 'borrower_deceased', 'borrower_missing', 'settlement', 'writeoff') OR foreclosure_type IS NULL);

ALTER TABLE loans DROP CONSTRAINT IF EXISTS chk_amounts_positive;
ALTER TABLE loans ADD CONSTRAINT chk_amounts_positive 
    CHECK (principal_amount > 0 AND emi_amount > 0 AND total_amount > 0 AND net_disbursed > 0 AND total_paid >= 0 AND remaining_balance >= 0);

-- Collections constraints
ALTER TABLE collections DROP CONSTRAINT IF EXISTS chk_payment_mode;
ALTER TABLE collections ADD CONSTRAINT chk_payment_mode 
    CHECK (payment_mode IN ('cash', 'upi', 'bank_transfer', 'cheque', 'other'));

ALTER TABLE collections DROP CONSTRAINT IF EXISTS chk_amounts_positive_col;
ALTER TABLE collections ADD CONSTRAINT chk_amounts_positive_col 
    CHECK (expected_amount > 0 AND collected_amount > 0 AND balance_amount >= 0);

ALTER TABLE collections DROP CONSTRAINT IF EXISTS chk_installment_number;
ALTER TABLE collections ADD CONSTRAINT chk_installment_number 
    CHECK (installment_number >= 1);

-- Staff constraints
ALTER TABLE staff DROP CONSTRAINT IF EXISTS chk_staff_role;
ALTER TABLE staff ADD CONSTRAINT chk_staff_role 
    CHECK (role IN ('admin', 'manager', 'field_officer', 'accountant', 'staff'));

ALTER TABLE staff DROP CONSTRAINT IF EXISTS chk_staff_status;
ALTER TABLE staff ADD CONSTRAINT chk_staff_status 
    CHECK (status IN ('active', 'inactive', 'suspended'));

ALTER TABLE staff DROP CONSTRAINT IF EXISTS chk_staff_phone_format;
ALTER TABLE staff ADD CONSTRAINT chk_staff_phone_format 
    CHECK (phone ~ '^[0-9]{10}$');

-- Repayment Methods constraints
ALTER TABLE repayment_methods DROP CONSTRAINT IF EXISTS chk_rm_type;
ALTER TABLE repayment_methods ADD CONSTRAINT chk_rm_type 
    CHECK (type IN ('cash', 'upi', 'bank_transfer', 'cheque', 'custom'));

ALTER TABLE repayment_methods DROP CONSTRAINT IF EXISTS chk_realization_days;
ALTER TABLE repayment_methods ADD CONSTRAINT chk_realization_days 
    CHECK (expected_realization_days >= 0);

-- ============================================================
-- PHASE 5: ADD UNIQUE CONSTRAINTS
-- ============================================================

-- Borrowers
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_borrowers_phone') THEN
        ALTER TABLE borrowers ADD CONSTRAINT uq_borrowers_phone UNIQUE (phone);
    END IF;
END $$;

-- Loan Types
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_loan_types_code') THEN
        ALTER TABLE loan_types ADD CONSTRAINT uq_loan_types_code UNIQUE (code);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_loan_types_name') THEN
        ALTER TABLE loan_types ADD CONSTRAINT uq_loan_types_name UNIQUE (name);
    END IF;
END $$;

-- Staff
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_staff_email') THEN
        ALTER TABLE staff ADD CONSTRAINT uq_staff_email UNIQUE (email);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_staff_phone') THEN
        ALTER TABLE staff ADD CONSTRAINT uq_staff_phone UNIQUE (phone);
    END IF;
END $$;

-- Repayment Methods
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'uq_repayment_methods_name') THEN
        ALTER TABLE repayment_methods ADD CONSTRAINT uq_repayment_methods_name UNIQUE (name);
    END IF;
END $$;

-- ============================================================
-- PHASE 6: ADD FOREIGN KEY CONSTRAINTS
-- ============================================================

-- Add foreign keys for created_by fields
DO $$ 
BEGIN
    -- Borrowers
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_borrowers_created_by') THEN
        ALTER TABLE borrowers ADD CONSTRAINT fk_borrowers_created_by 
            FOREIGN KEY (created_by) REFERENCES staff(id) ON DELETE SET NULL;
    END IF;
    
    -- Loans
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_loans_created_by') THEN
        ALTER TABLE loans ADD CONSTRAINT fk_loans_created_by 
            FOREIGN KEY (created_by) REFERENCES staff(id) ON DELETE RESTRICT;
    END IF;
    
    -- Collections
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_collections_created_by') THEN
        ALTER TABLE collections ADD CONSTRAINT fk_collections_created_by 
            FOREIGN KEY (created_by) REFERENCES staff(id) ON DELETE RESTRICT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_collections_repayment_method') THEN
        ALTER TABLE collections ADD CONSTRAINT fk_collections_repayment_method 
            FOREIGN KEY (repayment_method_id) REFERENCES repayment_methods(id) ON DELETE SET NULL;
    END IF;
    
    -- Repayment Methods
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_repayment_methods_created_by') THEN
        ALTER TABLE repayment_methods ADD CONSTRAINT fk_repayment_methods_created_by 
            FOREIGN KEY (created_by) REFERENCES staff(id) ON DELETE RESTRICT;
    END IF;
END $$;

-- ============================================================
-- PHASE 7: CREATE TRIGGERS
-- ============================================================

-- Trigger: Auto-generate borrower code (if not exists)
CREATE OR REPLACE FUNCTION generate_borrower_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.code IS NULL OR NEW.code = '' THEN
        NEW.code := 'BOR' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 4) AS INTEGER)), 0) + 1 FROM borrowers WHERE code ~ '^BOR[0-9]+$')::TEXT, 3, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_borrower_code ON borrowers;
CREATE TRIGGER trg_borrower_code
BEFORE INSERT ON borrowers
FOR EACH ROW EXECUTE FUNCTION generate_borrower_code();

-- Trigger: Auto-generate loan type code
CREATE OR REPLACE FUNCTION generate_loan_type_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.code IS NULL OR NEW.code = '' THEN
        NEW.code := 'LT' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 3) AS INTEGER)), 0) + 1 FROM loan_types WHERE code ~ '^LT[0-9]+$')::TEXT, 3, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_loan_type_code ON loan_types;
CREATE TRIGGER trg_loan_type_code
BEFORE INSERT ON loan_types
FOR EACH ROW EXECUTE FUNCTION generate_loan_type_code();

-- Trigger: Auto-generate staff code
CREATE OR REPLACE FUNCTION generate_staff_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.employee_code IS NULL OR NEW.employee_code = '' THEN
        NEW.employee_code := 'EMP' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(employee_code FROM 4) AS INTEGER)), 0) + 1 FROM staff WHERE employee_code ~ '^EMP[0-9]+$')::TEXT, 3, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_staff_code ON staff;
CREATE TRIGGER trg_staff_code
BEFORE INSERT ON staff
FOR EACH ROW EXECUTE FUNCTION generate_staff_code();

-- Trigger: Auto-generate loan number
CREATE OR REPLACE FUNCTION generate_loan_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.loan_number IS NULL OR NEW.loan_number = '' THEN
        NEW.loan_number := 'LN' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(loan_number FROM 3) AS INTEGER)), 0) + 1 FROM loans WHERE loan_number ~ '^LN[0-9]+$')::TEXT, 5, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_loan_number ON loans;
CREATE TRIGGER trg_loan_number
BEFORE INSERT ON loans
FOR EACH ROW EXECUTE FUNCTION generate_loan_number();

-- Trigger: Auto-generate collection number
CREATE OR REPLACE FUNCTION generate_collection_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.collection_number IS NULL OR NEW.collection_number = '' THEN
        NEW.collection_number := 'COL' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(collection_number FROM 4) AS INTEGER)), 0) + 1 FROM collections WHERE collection_number ~ '^COL[0-9]+$')::TEXT, 5, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_collection_number ON collections;
CREATE TRIGGER trg_collection_number
BEFORE INSERT ON collections
FOR EACH ROW EXECUTE FUNCTION generate_collection_number();

-- Trigger: Update loan balance after collection
CREATE OR REPLACE FUNCTION update_loan_after_collection()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE loans 
    SET 
        total_paid = total_paid + NEW.collected_amount,
        remaining_balance = GREATEST(0, total_amount - (total_paid + NEW.collected_amount)),
        status = CASE 
            WHEN (total_amount - (total_paid + NEW.collected_amount)) <= 0 THEN 'closed'
            ELSE status
        END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.loan_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_loan_balance ON collections;
CREATE TRIGGER trg_update_loan_balance
AFTER INSERT ON collections
FOR EACH ROW EXECUTE FUNCTION update_loan_after_collection();

-- Trigger: Update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_borrowers_updated_at ON borrowers;
CREATE TRIGGER trg_borrowers_updated_at BEFORE UPDATE ON borrowers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
DROP TRIGGER IF EXISTS trg_loan_types_updated_at ON loan_types;
CREATE TRIGGER trg_loan_types_updated_at BEFORE UPDATE ON loan_types
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
DROP TRIGGER IF EXISTS trg_staff_updated_at ON staff;
CREATE TRIGGER trg_staff_updated_at BEFORE UPDATE ON staff
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
DROP TRIGGER IF EXISTS trg_repayment_methods_updated_at ON repayment_methods;
CREATE TRIGGER trg_repayment_methods_updated_at BEFORE UPDATE ON repayment_methods
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
DROP TRIGGER IF EXISTS trg_loans_updated_at ON loans;
CREATE TRIGGER trg_loans_updated_at BEFORE UPDATE ON loans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- PHASE 8: CREATE VIEWS
-- ============================================================

CREATE OR REPLACE VIEW vw_active_loans AS
SELECT 
    l.id,
    l.loan_number,
    l.borrower_name,
    l.principal_amount,
    l.emi_amount,
    l.total_amount,
    l.total_paid,
    l.remaining_balance,
    l.status,
    l.disbursement_date,
    l.end_date,
    b.phone as borrower_phone,
    b.status as borrower_status
FROM loans l
JOIN borrowers b ON l.borrower_id = b.id
WHERE l.status IN ('active', 'overdue', 'defaulted');

CREATE OR REPLACE VIEW vw_collection_summary AS
SELECT 
    DATE(c.collection_date) as collection_date,
    COUNT(*) as total_collections,
    SUM(c.collected_amount) as total_collected,
    SUM(CASE WHEN c.is_realized THEN c.collected_amount ELSE 0 END) as realized_amount,
    SUM(CASE WHEN NOT c.is_realized THEN c.collected_amount ELSE 0 END) as unrealized_amount
FROM collections c
GROUP BY DATE(c.collection_date);

-- ============================================================
-- PHASE 9: DATA CLEANUP
-- ============================================================

-- Fix any inconsistent data
UPDATE borrowers SET status_date = CURRENT_DATE WHERE status != 'active' AND status_date IS NULL;

-- Update created_by to '1' if NULL (default admin)
UPDATE borrowers SET created_by = '1' WHERE created_by IS NULL OR created_by = '';
UPDATE loans SET created_by = '1' WHERE created_by IS NULL OR created_by = '';
UPDATE collections SET created_by = '1' WHERE created_by IS NULL;
UPDATE repayment_methods SET created_by = '1' WHERE created_by IS NULL;

-- ============================================================
-- PHASE 10: ADD INDEXES FOR PERFORMANCE
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_borrowers_status ON borrowers(status);
CREATE INDEX IF NOT EXISTS idx_borrowers_borrower_type ON borrowers(borrower_type);
CREATE INDEX IF NOT EXISTS idx_borrowers_created_at ON borrowers(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_loan_types_is_active ON loan_types(is_active);

CREATE INDEX IF NOT EXISTS idx_loans_loan_type_id ON loans(loan_type_id);
CREATE INDEX IF NOT EXISTS idx_loans_disbursement_date ON loans(disbursement_date DESC);

CREATE INDEX IF NOT EXISTS idx_collections_borrower_id ON collections(borrower_id);
CREATE INDEX IF NOT EXISTS idx_collections_pay_date ON collections(pay_date);
CREATE INDEX IF NOT EXISTS idx_collections_is_realized ON collections(is_realized);

CREATE INDEX IF NOT EXISTS idx_staff_status ON staff(status);

CREATE INDEX IF NOT EXISTS idx_repayment_methods_type ON repayment_methods(type);
CREATE INDEX IF NOT EXISTS idx_repayment_methods_is_active ON repayment_methods(is_active);

-- ============================================================
-- MIGRATION COMPLETE
-- ============================================================

COMMIT;

-- Verify migration success
SELECT 'Migration completed successfully!' as status;

-- Show table counts
SELECT 
    'borrowers' as table_name, COUNT(*) as record_count FROM borrowers
UNION ALL SELECT 'loan_types', COUNT(*) FROM loan_types
UNION ALL SELECT 'loans', COUNT(*) FROM loans
UNION ALL SELECT 'collections', COUNT(*) FROM collections
UNION ALL SELECT 'staff', COUNT(*) FROM staff
UNION ALL SELECT 'repayment_methods', COUNT(*) FROM repayment_methods;
