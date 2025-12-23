-- =================================================================
-- MIGRATION: Quick Schema Alignment (Data-Aware Version)
-- Version: 1.0.1
-- Date: December 23, 2025
--
-- This version first fixes data, then applies constraints
-- =================================================================

BEGIN;

-- ============================================================
-- STEP 1: RENAME COLUMNS FIRST
-- ============================================================

-- Borrowers: fore_closure_* → status (rename before data fixes)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='borrowers' AND column_name='fore_closure_status') THEN
        ALTER TABLE borrowers RENAME COLUMN fore_closure_status TO status;
    END IF;
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='borrowers' AND column_name='fore_closure_remarks') THEN
        ALTER TABLE borrowers RENAME COLUMN fore_closure_remarks TO status_remarks;
    END IF;
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='borrowers' AND column_name='fore_closure_date') THEN
        ALTER TABLE borrowers RENAME COLUMN fore_closure_date TO status_date;
    END IF;
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

-- Loans: fore_closure_* → foreclosure_*
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='fore_closure_type') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='foreclosure_type') THEN
            ALTER TABLE loans RENAME COLUMN fore_closure_type TO foreclosure_type;
        END IF;
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='fore_closure_date') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='foreclosure_date') THEN
            ALTER TABLE loans RENAME COLUMN fore_closure_date TO foreclosure_date;
        END IF;
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='fore_closure_remarks') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='foreclosure_remarks') THEN
            ALTER TABLE loans RENAME COLUMN fore_closure_remarks TO foreclosure_remarks;
        END IF;
    END IF;
END $$;

-- ============================================================
-- STEP 2: FIX EXISTING DATA
-- ============================================================

-- Fix pin codes that aren't 6 digits
UPDATE borrowers SET pin_code = LPAD(pin_code, 6, '0') WHERE LENGTH(pin_code) < 6;
UPDATE borrowers SET pin_code = SUBSTRING(pin_code FROM 1 FOR 6) WHERE LENGTH(pin_code) > 6;

-- Set defaults for borrower status (now renamed)
UPDATE borrowers SET status = 'active' WHERE status IS NULL OR status = '';
UPDATE borrowers SET borrower_type = 'individual' WHERE borrower_type IS NULL OR borrower_type = '';

-- Fix loan types
UPDATE loan_types SET is_active = TRUE WHERE is_active IS NULL;
UPDATE loan_types SET processing_fee_percent = processing_fee WHERE processing_fee_percent IS NULL AND processing_fee IS NOT NULL;
UPDATE loan_types SET late_payment_penalty_percent = 2.00 WHERE late_payment_penalty_percent IS NULL;
UPDATE loan_types SET eligible_borrower_types = 'both' WHERE eligible_borrower_types IS NULL;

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

-- Fix collections
UPDATE collections SET is_realized = TRUE WHERE is_realized IS NULL AND payment_mode = 'cash';
UPDATE collections SET is_realized = FALSE WHERE is_realized IS NULL AND payment_mode != 'cash' AND realization_date > CURRENT_DATE;
UPDATE collections SET is_realized = TRUE WHERE is_realized IS NULL;
UPDATE collections SET created_by = CAST(created_by AS INTEGER) WHERE created_by IS NOT NULL AND created_by ~ '^[0-9]+$';
UPDATE collections SET created_by = 1 WHERE created_by IS NULL OR created_by = '';

-- Fix staff/borrowers/loans created_by references
UPDATE borrowers SET created_by = CAST(created_by AS INTEGER) WHERE created_by IS NOT NULL AND created_by ~ '^[0-9]+$';
UPDATE borrowers SET created_by = 1 WHERE created_by IS NULL OR created_by = '';

UPDATE loans SET created_by = CAST(created_by AS INTEGER) WHERE created_by ~ '^[0-9]+$';
UPDATE loans SET created_by = 1 WHERE created_by IS NULL OR created_by = '';

UPDATE repayment_methods SET created_by = CAST(created_by AS INTEGER) WHERE created_by ~ '^[0-9]+$';
UPDATE repayment_methods SET created_by = 1 WHERE created_by IS NULL OR created_by = '';

-- ============================================================
-- STEP 3: ADD MISSING COLUMNS (IF NOT EXISTS)
-- ============================================================

-- Borrowers
ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Loan Types
ALTER TABLE loan_types ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Loans
ALTER TABLE loans ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Staff
ALTER TABLE staff ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Repayment Methods
ALTER TABLE repayment_methods ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- STEP 4: SET NOT NULL (where safe)
-- ============================================================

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
-- STEP 5: CREATE TRIGGERS
-- ============================================================

-- Auto-update timestamps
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

-- Auto-generate codes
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

-- Loan balance update trigger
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

-- ============================================================
-- STEP 6: CREATE VIEWS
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
-- MIGRATION COMPLETE
-- ============================================================

COMMIT;

SELECT 'Migration completed successfully!' as status;

SELECT 
    'borrowers' as table_name, COUNT(*) as record_count FROM borrowers
UNION ALL SELECT 'loan_types', COUNT(*) FROM loan_types
UNION ALL SELECT 'loans', COUNT(*) FROM loans
UNION ALL SELECT 'collections', COUNT(*) FROM collections
UNION ALL SELECT 'staff', COUNT(*) FROM staff
UNION ALL SELECT 'repayment_methods', COUNT(*) FROM repayment_methods;
