-- =================================================================
-- MINIMAL SCHEMA ALIGNMENT
-- Only renames columns and adds essential triggers
-- Safe for existing data
-- =================================================================

BEGIN;

-- ============================================================
-- STEP 1: RENAME BORROWER COLUMNS
-- ============================================================

-- Rename borrowers: fore_closure_* → status, status_remarks, status_date
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='borrowers' AND column_name='fore_closure_status') THEN
        ALTER TABLE borrowers RENAME COLUMN fore_closure_status TO status;
        RAISE NOTICE 'Renamed borrowers.fore_closure_status to status';
    ELSE
        RAISE NOTICE 'Column borrowers.fore_closure_status already renamed or does not exist';
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='borrowers' AND column_name='fore_closure_remarks') THEN
        ALTER TABLE borrowers RENAME COLUMN fore_closure_remarks TO status_remarks;
        RAISE NOTICE 'Renamed borrowers.fore_closure_remarks to status_remarks';
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='borrowers' AND column_name='fore_closure_date') THEN
        ALTER TABLE borrowers RENAME COLUMN fore_closure_date TO status_date;
        RAISE NOTICE 'Renamed borrowers.fore_closure_date to status_date';
    END IF;
END $$;

-- ============================================================
-- STEP 2: RENAME LOAN COLUMNS
-- ============================================================

-- Rename loans: fore_closure_* → foreclosure_*
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='fore_closure_type') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='foreclosure_type') THEN
            ALTER TABLE loans RENAME COLUMN fore_closure_type TO foreclosure_type;
            RAISE NOTICE 'Renamed loans.fore_closure_type to foreclosure_type';
        END IF;
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='fore_closure_date') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='foreclosure_date') THEN
            ALTER TABLE loans RENAME COLUMN fore_closure_date TO foreclosure_date;
            RAISE NOTICE 'Renamed loans.fore_closure_date to foreclosure_date';
        END IF;
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='fore_closure_remarks') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='loans' AND column_name='foreclosure_remarks') THEN
            ALTER TABLE loans RENAME COLUMN fore_closure_remarks TO foreclosure_remarks;
            RAISE NOTICE 'Renamed loans.fore_closure_remarks to foreclosure_remarks';
        END IF;
    END IF;
END $$;

-- ============================================================
-- STEP 3: ADD updated_at COLUMNS
-- ============================================================

ALTER TABLE borrowers ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE loan_types ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE loans ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE repayment_methods ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- STEP 4: CREATE TIMESTAMP TRIGGERS
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing triggers if any
DROP TRIGGER IF EXISTS trg_borrowers_updated_at ON borrowers;
DROP TRIGGER IF EXISTS trg_loan_types_updated_at ON loan_types;
DROP TRIGGER IF EXISTS trg_staff_updated_at ON staff;
DROP TRIGGER IF EXISTS trg_repayment_methods_updated_at ON repayment_methods;
DROP TRIGGER IF EXISTS trg_loans_updated_at ON loans;

-- Create triggers
CREATE TRIGGER trg_borrowers_updated_at BEFORE UPDATE ON borrowers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER trg_loan_types_updated_at BEFORE UPDATE ON loan_types
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER trg_staff_updated_at BEFORE UPDATE ON staff
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER trg_repayment_methods_updated_at BEFORE UPDATE ON repayment_methods
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    
CREATE TRIGGER trg_loans_updated_at BEFORE UPDATE ON loans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- STEP 5: CREATE USEFUL VIEWS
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
    SUM(CASE WHEN c.realization_date IS NOT NULL THEN c.collected_amount ELSE 0 END) as realized_amount,
    SUM(CASE WHEN c.realization_date IS NULL THEN c.collected_amount ELSE 0 END) as unrealized_amount
FROM collections c
GROUP BY DATE(c.collection_date);

-- ============================================================
-- MIGRATION COMPLETE
-- ============================================================

COMMIT;

SELECT 'Schema alignment completed successfully!' as status;
SELECT 'Key changes:' as info
UNION ALL SELECT '- Renamed borrowers: fore_closure_status → status'
UNION ALL SELECT '- Renamed loans: fore_closure_* → foreclosure_*'
UNION ALL SELECT '- Added updated_at columns with auto-update triggers'
UNION ALL SELECT '- Created views: vw_active_loans, vw_collection_summary';
