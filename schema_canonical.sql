-- ================================================================
-- CANONICAL DATABASE SCHEMA FOR MICROFINANCE MANAGEMENT SYSTEM
-- Version: 1.0.0 (Aligned)
-- Date: December 23, 2025
-- 
-- This schema represents the single source of truth for the system.
-- All backend APIs and frontend must conform to this structure.
-- ================================================================

-- ============================================================
-- ENUMS AND TYPES
-- ============================================================

-- Note: PostgreSQL doesn't have native enum types in older versions
-- We use CHECK constraints instead for portability

-- ============================================================
-- TABLE: borrowers
-- ============================================================
CREATE TABLE borrowers (
    -- Identity
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by INTEGER, -- Will be FK to staff.id after staff table exists
    
    -- Basic Information (Required for ALL)
    full_name VARCHAR(255) NOT NULL CHECK (LENGTH(TRIM(full_name)) >= 2),
    display_name VARCHAR(100) NOT NULL CHECK (LENGTH(TRIM(display_name)) >= 1),
    borrower_type VARCHAR(20) NOT NULL DEFAULT 'individual' CHECK (borrower_type IN ('individual', 'company')),
    phone VARCHAR(10) UNIQUE NOT NULL CHECK (phone ~ '^[0-9]{10}$'),
    address TEXT NOT NULL CHECK (LENGTH(TRIM(address)) >= 10),
    city VARCHAR(100) NOT NULL CHECK (LENGTH(TRIM(city)) >= 2),
    state VARCHAR(100) NOT NULL CHECK (LENGTH(TRIM(state)) >= 2),
    pin_code VARCHAR(6) NOT NULL CHECK (pin_code ~ '^[0-9]{6}$'),
    
    -- Individual-Specific Fields
    father_name VARCHAR(255) CHECK (father_name IS NULL OR LENGTH(TRIM(father_name)) >= 2),
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
    govt_id VARCHAR(20) CHECK (govt_id IS NULL OR govt_id ~ '^[0-9]{4}-[0-9]{4}-[0-9]{4}$' OR govt_id ~ '^[0-9]{12}$'),
    pan VARCHAR(10) NOT NULL CHECK (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$'),
    
    -- Company-Specific Fields
    gst_number VARCHAR(15) CHECK (gst_number IS NULL OR gst_number ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$'),
    primary_contact_name VARCHAR(255) CHECK (primary_contact_name IS NULL OR LENGTH(TRIM(primary_contact_name)) >= 2),
    primary_contact_govt_id VARCHAR(20),
    primary_contact_pan VARCHAR(10) CHECK (primary_contact_pan IS NULL OR primary_contact_pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]{1}$'),
    
    -- Optional Fields
    landline VARCHAR(11) CHECK (landline IS NULL OR (landline ~ '^[0-9]{6,11}$')),
    email VARCHAR(255) CHECK (email IS NULL OR email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
    
    -- Lifecycle Status
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deceased', 'missing', 'absconded', 'defaulted')),
    status_remarks TEXT CHECK (status_remarks IS NULL OR LENGTH(status_remarks) <= 1000),
    status_date DATE,
    
    -- Audit
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Constraints
    CONSTRAINT borrower_type_validation CHECK (
        (borrower_type = 'individual' AND gender IS NOT NULL AND father_name IS NOT NULL) OR
        (borrower_type = 'company' AND gst_number IS NOT NULL AND primary_contact_name IS NOT NULL)
    ),
    CONSTRAINT email_unique_if_present UNIQUE NULLS NOT DISTINCT (email)
);

-- Indexes
CREATE INDEX idx_borrowers_code ON borrowers(code);
CREATE INDEX idx_borrowers_phone ON borrowers(phone);
CREATE INDEX idx_borrowers_status ON borrowers(status);
CREATE INDEX idx_borrowers_created_at ON borrowers(created_at DESC);

-- ============================================================
-- TABLE: loan_types
-- ============================================================
CREATE TABLE loan_types (
    -- Identity
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Basic Information
    name VARCHAR(255) UNIQUE NOT NULL CHECK (LENGTH(TRIM(name)) >= 3),
    description TEXT CHECK (description IS NULL OR LENGTH(description) <= 1000),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Financial Terms
    interest_rate DECIMAL(5,2) NOT NULL CHECK (interest_rate >= 0.01 AND interest_rate <= 99.99),
    min_amount DECIMAL(15,2) NOT NULL CHECK (min_amount >= 1000.00),
    max_amount DECIMAL(15,2) NOT NULL CHECK (max_amount >= min_amount),
    min_tenure INTEGER NOT NULL CHECK (min_tenure >= 1),
    max_tenure INTEGER NOT NULL CHECK (max_tenure >= min_tenure),
    repayment_frequency VARCHAR(10) NOT NULL CHECK (repayment_frequency IN ('daily', 'weekly', 'monthly')),
    processing_fee_percent DECIMAL(5,2) NOT NULL DEFAULT 2.00 CHECK (processing_fee_percent >= 0 AND processing_fee_percent <= 10.00),
    
    -- Penalties
    late_payment_penalty_percent DECIMAL(5,2) NOT NULL DEFAULT 2.00 CHECK (late_payment_penalty_percent >= 0 AND late_payment_penalty_percent <= 10.00),
    
    -- Eligibility
    eligible_borrower_types VARCHAR(20) NOT NULL DEFAULT 'both' CHECK (eligible_borrower_types IN ('individual', 'company', 'both')),
    
    -- Audit
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes
CREATE INDEX idx_loan_types_code ON loan_types(code);
CREATE INDEX idx_loan_types_is_active ON loan_types(is_active);

-- ============================================================
-- TABLE: staff
-- ============================================================
CREATE TABLE staff (
    -- Identity
    id SERIAL PRIMARY KEY,
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Basic Information
    full_name VARCHAR(255) NOT NULL CHECK (LENGTH(TRIM(full_name)) >= 2),
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'manager', 'field_officer', 'accountant')),
    phone VARCHAR(10) UNIQUE NOT NULL CHECK (phone ~ '^[0-9]{10}$'),
    email VARCHAR(255) UNIQUE NOT NULL CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'),
    address TEXT,
    city VARCHAR(100),
    landline VARCHAR(11) CHECK (landline IS NULL OR (landline ~ '^[0-9]{6,11}$')),
    
    -- Employment
    joining_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    
    -- Authentication (Future Implementation)
    username VARCHAR(50) UNIQUE,
    password_hash VARCHAR(255),
    must_change_password BOOLEAN DEFAULT TRUE,
    
    -- Audit
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Indexes
CREATE INDEX idx_staff_employee_code ON staff(employee_code);
CREATE INDEX idx_staff_status ON staff(status);

-- ============================================================
-- TABLE: repayment_methods
-- ============================================================
CREATE TABLE repayment_methods (
    -- Identity
    id SERIAL PRIMARY KEY,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by INTEGER NOT NULL REFERENCES staff(id) ON DELETE RESTRICT,
    
    -- Basic Information
    name VARCHAR(255) UNIQUE NOT NULL CHECK (LENGTH(TRIM(name)) >= 3),
    type VARCHAR(20) NOT NULL CHECK (type IN ('cash', 'upi', 'bank_transfer', 'cheque', 'custom')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Bank Details (Required for bank_transfer/cheque)
    receiving_bank VARCHAR(255),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(11) CHECK (ifsc_code IS NULL OR ifsc_code ~ '^[A-Z]{4}0[A-Z0-9]{6}$'),
    branch_location VARCHAR(255),
    
    -- Realization
    expected_realization_days INTEGER NOT NULL DEFAULT 0 CHECK (expected_realization_days >= 0),
    
    -- Audit
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Constraints
    CONSTRAINT bank_details_required CHECK (
        (type IN ('bank_transfer', 'cheque') AND receiving_bank IS NOT NULL AND account_number IS NOT NULL) OR
        (type NOT IN ('bank_transfer', 'cheque'))
    )
);

-- Indexes
CREATE INDEX idx_repayment_methods_type ON repayment_methods(type);
CREATE INDEX idx_repayment_methods_is_active ON repayment_methods(is_active);

-- ============================================================
-- TABLE: loans
-- ============================================================
CREATE TABLE loans (
    -- Identity
    id SERIAL PRIMARY KEY,
    loan_number VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by INTEGER NOT NULL REFERENCES staff(id) ON DELETE RESTRICT,
    
    -- Relationships (Immutable after creation)
    borrower_id INTEGER NOT NULL REFERENCES borrowers(id) ON DELETE RESTRICT,
    borrower_name VARCHAR(255) NOT NULL, -- Denormalized for reporting
    loan_type_id INTEGER NOT NULL REFERENCES loan_types(id) ON DELETE RESTRICT,
    loan_type_name VARCHAR(255) NOT NULL, -- Denormalized for reporting
    
    -- Financial Terms (Immutable after creation)
    principal_amount DECIMAL(15,2) NOT NULL CHECK (principal_amount > 0),
    interest_rate DECIMAL(5,2) NOT NULL CHECK (interest_rate > 0),
    tenure INTEGER NOT NULL CHECK (tenure > 0),
    repayment_frequency VARCHAR(10) NOT NULL CHECK (repayment_frequency IN ('daily', 'weekly', 'monthly')),
    
    -- Calculated Amounts (System-Calculated, Immutable)
    emi_amount DECIMAL(15,2) NOT NULL CHECK (emi_amount > 0),
    total_interest DECIMAL(15,2) NOT NULL CHECK (total_interest >= 0),
    total_amount DECIMAL(15,2) NOT NULL CHECK (total_amount > 0),
    processing_fee DECIMAL(15,2) NOT NULL CHECK (processing_fee >= 0),
    net_disbursed DECIMAL(15,2) NOT NULL CHECK (net_disbursed > 0),
    
    -- Dates (Immutable after creation)
    disbursement_date DATE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    -- Runtime State (Mutable)
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed', 'overdue', 'defaulted', 'unrecoverable')),
    total_paid DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK (total_paid >= 0),
    remaining_balance DECIMAL(15,2) NOT NULL CHECK (remaining_balance >= 0),
    
    -- Foreclosure Information (Optional)
    foreclosure_type VARCHAR(30) CHECK (foreclosure_type IN ('full_payment', 'unrecoverable')),
    foreclosure_date DATE,
    foreclosure_remarks TEXT CHECK (foreclosure_remarks IS NULL OR LENGTH(foreclosure_remarks) <= 1000),
    
    -- Audit
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    
    -- Constraints
    CONSTRAINT loan_dates_valid CHECK (start_date >= disbursement_date AND end_date > start_date),
    CONSTRAINT loan_amounts_valid CHECK (total_amount = (emi_amount * tenure) AND net_disbursed = (principal_amount - processing_fee)),
    CONSTRAINT foreclosure_consistency CHECK (
        (foreclosure_type IS NULL AND foreclosure_date IS NULL) OR
        (foreclosure_type IS NOT NULL AND foreclosure_date IS NOT NULL)
    )
);

-- Indexes
CREATE INDEX idx_loans_borrower_id ON loans(borrower_id);
CREATE INDEX idx_loans_loan_type_id ON loans(loan_type_id);
CREATE INDEX idx_loans_status ON loans(status);
CREATE INDEX idx_loans_loan_number ON loans(loan_number);
CREATE INDEX idx_loans_disbursement_date ON loans(disbursement_date DESC);

-- ============================================================
-- TABLE: collections
-- ============================================================
CREATE TABLE collections (
    -- Identity
    id SERIAL PRIMARY KEY,
    collection_number VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by INTEGER NOT NULL REFERENCES staff(id) ON DELETE RESTRICT,
    
    -- Relationships (Immutable)
    loan_id INTEGER NOT NULL REFERENCES loans(id) ON DELETE RESTRICT,
    loan_number VARCHAR(20) NOT NULL, -- Denormalized
    borrower_id INTEGER NOT NULL REFERENCES borrowers(id) ON DELETE RESTRICT,
    borrower_name VARCHAR(255) NOT NULL, -- Denormalized
    borrower_phone VARCHAR(10), -- Denormalized
    
    -- Payment Details (Immutable after creation)
    collection_date DATE NOT NULL,
    pay_date DATE NOT NULL, -- Which EMI installment this pays
    installment_number INTEGER NOT NULL CHECK (installment_number >= 1),
    expected_amount DECIMAL(15,2) NOT NULL CHECK (expected_amount > 0),
    collected_amount DECIMAL(15,2) NOT NULL CHECK (collected_amount > 0),
    balance_amount DECIMAL(15,2) NOT NULL DEFAULT 0 CHECK (balance_amount >= 0),
    
    -- Payment Method
    payment_mode VARCHAR(20) NOT NULL CHECK (payment_mode IN ('cash', 'upi', 'bank_transfer', 'cheque', 'other')),
    repayment_method_id INTEGER REFERENCES repayment_methods(id) ON DELETE SET NULL,
    transaction_id VARCHAR(100),
    
    -- Realization (for non-cash payments)
    realization_date DATE,
    is_realized BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Additional
    remarks TEXT CHECK (remarks IS NULL OR LENGTH(remarks) <= 500),
    
    -- Constraints
    CONSTRAINT balance_calculation CHECK (balance_amount = (expected_amount - collected_amount)),
    CONSTRAINT realization_for_non_cash CHECK (
        (payment_mode = 'cash' AND is_realized = TRUE AND realization_date IS NULL) OR
        (payment_mode != 'cash')
    )
);

-- Indexes
CREATE INDEX idx_collections_loan_id ON collections(loan_id);
CREATE INDEX idx_collections_borrower_id ON collections(borrower_id);
CREATE INDEX idx_collections_collection_date ON collections(collection_date DESC);
CREATE INDEX idx_collections_pay_date ON collections(pay_date);
CREATE INDEX idx_collections_is_realized ON collections(is_realized);

-- ============================================================
-- FOREIGN KEY CONSTRAINTS (Applied after all tables exist)
-- ============================================================
ALTER TABLE borrowers ADD CONSTRAINT fk_borrowers_created_by 
    FOREIGN KEY (created_by) REFERENCES staff(id) ON DELETE SET NULL;

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Trigger: Auto-generate Borrower ID (displayed as "Borrower ID" in UI, stored in 'code' column)
CREATE OR REPLACE FUNCTION generate_borrower_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.code IS NULL OR NEW.code = '' THEN
        NEW.code := 'BOR' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 4) AS INTEGER)), 0) + 1 FROM borrowers)::TEXT, 3, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_borrower_code
BEFORE INSERT ON borrowers
FOR EACH ROW EXECUTE FUNCTION generate_borrower_code();

-- Trigger: Auto-generate loan type code
CREATE OR REPLACE FUNCTION generate_loan_type_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.code IS NULL OR NEW.code = '' THEN
        NEW.code := 'LT' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 3) AS INTEGER)), 0) + 1 FROM loan_types)::TEXT, 3, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_loan_type_code
BEFORE INSERT ON loan_types
FOR EACH ROW EXECUTE FUNCTION generate_loan_type_code();

-- Trigger: Auto-generate staff code
CREATE OR REPLACE FUNCTION generate_staff_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.employee_code IS NULL OR NEW.employee_code = '' THEN
        NEW.employee_code := 'EMP' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(employee_code FROM 4) AS INTEGER)), 0) + 1 FROM staff)::TEXT, 3, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_staff_code
BEFORE INSERT ON staff
FOR EACH ROW EXECUTE FUNCTION generate_staff_code();

-- Trigger: Auto-generate loan number
CREATE OR REPLACE FUNCTION generate_loan_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.loan_number IS NULL OR NEW.loan_number = '' THEN
        NEW.loan_number := 'LN' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(loan_number FROM 3) AS INTEGER)), 0) + 1 FROM loans)::TEXT, 5, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_loan_number
BEFORE INSERT ON loans
FOR EACH ROW EXECUTE FUNCTION generate_loan_number();

-- Trigger: Auto-generate collection number (CL prefix, 8 digits, supports 10,000,000 unique collections)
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
        remaining_balance = total_amount - (total_paid + NEW.collected_amount),
        status = CASE 
            WHEN (total_amount - (total_paid + NEW.collected_amount)) <= 0 THEN 'closed'
            ELSE status
        END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.loan_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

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
-- VIEWS (For simplified queries)
-- ============================================================

-- Active Loans Summary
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

-- Collection Summary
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
-- COMMENTS (Documentation in database)
-- ============================================================
COMMENT ON TABLE borrowers IS 'Core entity representing loan borrowers (individuals or companies)';
COMMENT ON COLUMN borrowers.status IS 'Lifecycle status: active, deceased, missing, absconded, defaulted';
COMMENT ON COLUMN borrowers.borrower_type IS 'Type: individual or company - determines required fields';

COMMENT ON TABLE loans IS 'Core entity representing loan agreements';
COMMENT ON COLUMN loans.status IS 'Runtime status: active, closed, overdue, defaulted, unrecoverable';
COMMENT ON COLUMN loans.emi_amount IS 'Calculated using EMI formula: P * r * (1+r)^n / ((1+r)^n - 1)';

COMMENT ON TABLE collections IS 'Immutable transaction records of repayments';
COMMENT ON COLUMN collections.is_realized IS 'TRUE when funds are available (instant for cash, delayed for others)';

COMMENT ON TABLE loan_types IS 'Product definitions - loan offerings';
COMMENT ON COLUMN loan_types.processing_fee_percent IS 'Percentage of principal amount charged as processing fee';

COMMENT ON TABLE staff IS 'Employee/user accounts for system access';
COMMENT ON TABLE repayment_methods IS 'Payment channel definitions with realization timelines';
