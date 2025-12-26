-- Create tables for microfinance application

-- Borrowers table
CREATE TABLE IF NOT EXISTS borrowers (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    father_name VARCHAR(255),
    borrower_type VARCHAR(20) DEFAULT 'individual',
    gender VARCHAR(20),
    phone VARCHAR(20) NOT NULL,
    landline VARCHAR(20),
    email VARCHAR(255),
    govt_id VARCHAR(50),
    pan VARCHAR(20),
    gst_number VARCHAR(15),
    primary_contact_name VARCHAR(255),
    primary_contact_govt_id VARCHAR(50),
    primary_contact_pan VARCHAR(20),
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pin_code VARCHAR(10) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    status_remarks TEXT,
    foreclosure_status VARCHAR(20) DEFAULT 'active',
    foreclosure_remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50) NOT NULL
);

-- Loan Types table
CREATE TABLE IF NOT EXISTS loan_types (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    borrower_type VARCHAR(20) DEFAULT 'individual',
    interest_rate DECIMAL(5,2) NOT NULL,
    min_amount DECIMAL(15,2) NOT NULL,
    max_amount DECIMAL(15,2) NOT NULL,
    min_tenure INTEGER NOT NULL,
    max_tenure INTEGER NOT NULL,
    repayment_frequency VARCHAR(20) NOT NULL,
    processing_fee DECIMAL(5,2) NOT NULL,
    late_payment_penalty DECIMAL(5,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_deleted BOOLEAN DEFAULT false,
    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50) NOT NULL
);

-- Staff table
CREATE TABLE IF NOT EXISTS staff (
    id SERIAL PRIMARY KEY,
    employee_code VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    landline VARCHAR(20),
    email VARCHAR(255),
    city VARCHAR(100),
    address TEXT,
    joining_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    username VARCHAR(50) UNIQUE,
    password_hash VARCHAR(255) DEFAULT 'staff123',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for username lookup
CREATE INDEX IF NOT EXISTS idx_staff_username ON staff(username);

-- Repayment Methods table
CREATE TABLE IF NOT EXISTS repayment_methods (
    id SERIAL PRIMARY KEY,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    receiving_bank VARCHAR(255),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(20),
    branch_location VARCHAR(255),
    expected_realization_days INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(50) NOT NULL
);

-- Loans table
CREATE TABLE IF NOT EXISTS loans (
    id SERIAL PRIMARY KEY,
    loan_number VARCHAR(20) UNIQUE NOT NULL,
    borrower_id INTEGER NOT NULL REFERENCES borrowers(id),
    borrower_name VARCHAR(255) NOT NULL,
    loan_type_id INTEGER NOT NULL REFERENCES loan_types(id),
    loan_type_code VARCHAR(20) NOT NULL,
    loan_type_name VARCHAR(255) NOT NULL,
    principal_amount DECIMAL(15,2) NOT NULL,
    interest_rate DECIMAL(5,2) NOT NULL,
    tenure INTEGER NOT NULL,
    repayment_frequency VARCHAR(20) NOT NULL,
    emi_amount DECIMAL(15,2) NOT NULL,
    total_interest DECIMAL(15,2) NOT NULL,
    total_amount DECIMAL(15,2) NOT NULL,
    processing_fee DECIMAL(15,2) NOT NULL,
    net_disbursed DECIMAL(15,2) NOT NULL,
    disbursement_date DATE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    total_paid DECIMAL(15,2) DEFAULT 0,
    remaining_balance DECIMAL(15,2) NOT NULL,
    foreclosure_type VARCHAR(50),
    foreclosure_date DATE,
    foreclosure_remarks TEXT,
    created_by VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Collections table
CREATE TABLE IF NOT EXISTS collections (
    id SERIAL PRIMARY KEY,
    collection_number VARCHAR(20) UNIQUE NOT NULL,
    loan_id INTEGER NOT NULL REFERENCES loans(id),
    loan_number VARCHAR(20) NOT NULL,
    borrower_id INTEGER NOT NULL REFERENCES borrowers(id),
    borrower_name VARCHAR(255) NOT NULL,
    borrower_phone VARCHAR(20),
    collection_date DATE NOT NULL,
    pay_date DATE NOT NULL,
    installment_number INTEGER NOT NULL,
    expected_amount DECIMAL(15,2) NOT NULL,
    collected_amount DECIMAL(15,2) NOT NULL,
    balance_amount DECIMAL(15,2) DEFAULT 0,
    payment_mode VARCHAR(50) NOT NULL,
    repayment_method_id INTEGER REFERENCES repayment_methods(id),
    transaction_id VARCHAR(100),
    realization_date DATE,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_borrowers_code ON borrowers(code);
CREATE INDEX IF NOT EXISTS idx_borrowers_phone ON borrowers(phone);
CREATE INDEX IF NOT EXISTS idx_loan_types_code ON loan_types(code);
CREATE INDEX IF NOT EXISTS idx_loans_borrower_id ON loans(borrower_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans(status);
CREATE INDEX IF NOT EXISTS idx_loans_loan_number ON loans(loan_number);
CREATE INDEX IF NOT EXISTS idx_collections_loan_id ON collections(loan_id);
CREATE INDEX IF NOT EXISTS idx_collections_collection_date ON collections(collection_date);
CREATE INDEX IF NOT EXISTS idx_staff_employee_code ON staff(employee_code);

-- Insert initial demo data

-- Borrowers (code format: BR0001 - matches backend)
INSERT INTO borrowers (code, full_name, display_name, father_name, borrower_type, gender, phone, email, govt_id, pan, address, city, state, pin_code, foreclosure_status, created_by, created_at) VALUES
('BR0001', 'Prakash Sharma', 'Prakash', 'Ramesh Sharma', 'individual', 'male', '9876543214', 'prakash@email.com', '1234-5678-9012', 'BMQPR2946K', '155, Nehru Nagar, Main Road', 'Madurai', 'Tamil Nadu', '625850', 'active', '1', '2025-12-15'),
('BR0002', 'Hanisha Enterprises', 'Hanisha', NULL, 'company', 'other', '9876543215', NULL, '9876-5432-1098', 'BRJPK9386C', 'No.24, Vaniyambadi Taluk, Chinnavarikam Village', 'Vellore', 'Tamil Nadu', '600007', 'active', '1', '2025-07-04'),
('BR0003', 'Sri Sai Traders', 'Sri Sai', NULL, 'company', 'other', '9876543220', NULL, '5555-6666-7777', 'BMQPS1234T', '46, NEEK Main Road, Sholavandhan', 'Madurai', 'Tamil Nadu', '625214', 'active', '1', '2025-09-10');

-- Loan Types (code format: LT0001 - Loan Type ID)
INSERT INTO loan_types (code, name, description, borrower_type, interest_rate, min_amount, max_amount, min_tenure, max_tenure, repayment_frequency, processing_fee, late_payment_penalty, is_active, created_by, created_at) VALUES
('LT0001', 'Business Loan', 'Short-term working capital for small businesses', 'individual', 18.00, 10000.00, 500000.00, 3, 24, 'monthly', 2.00, 2.00, true, '1', '2025-12-09'),
('LT0002', 'Daily Collection Loan', 'Daily repayment micro loans for vendors', 'individual', 24.00, 5000.00, 100000.00, 30, 100, 'daily', 1.50, 1.00, true, '1', '2025-12-16'),
('LT0003', 'Weekly Loan', 'Weekly repayment loans for regular earners', 'individual', 20.00, 10000.00, 200000.00, 12, 52, 'weekly', 1.50, 1.50, true, '1', '2025-12-16');

-- Staff (includes city and landline columns)
-- First insert the admin user with username and password
INSERT INTO staff (employee_code, full_name, role, phone, landline, email, city, address, joining_date, status, username, password_hash) VALUES
('EMP000', 'System Administrator', 'admin', '9876543210', NULL, 'admin@microfinance.com', 'Chennai', 'Head Office', '2024-01-01', 'active', 'admin', 'admin123');

-- Then insert regular staff members
INSERT INTO staff (employee_code, full_name, role, phone, landline, email, city, address, joining_date, status, username, password_hash) VALUES
('EMP001', 'Ravi Kumar', 'staff', '9876543211', NULL, 'ravi@microfinance.com', 'Chennai', '123 Main Street, T Nagar', '2024-01-15', 'active', 'ravikumar', 'staff123'),
('EMP002', 'Priya Devi', 'staff', '9876543221', '04422334455', 'priya@microfinance.com', 'Chennai', '45 Anna Nagar East', '2024-02-20', 'active', 'priyadevi', 'staff123'),
('EMP003', 'Kumar S', 'staff', '9876543222', NULL, 'kumar@microfinance.com', 'Madurai', '67 Meenakshi Street', '2024-03-10', 'active', 'kumars', 'staff123'),
('EMP004', 'Lakshmi R', 'staff', '9876543223', '04224556677', 'lakshmi@microfinance.com', 'Coimbatore', '89 RS Puram Main Road', '2024-04-01', 'active', 'lakshmiri', 'staff123'),
('EMP005', 'Venkat P', 'staff', '9876543224', NULL, 'venkat@microfinance.com', 'Salem', '12 Five Roads Junction', '2024-05-15', 'active', 'venkatp', 'staff123');

-- Repayment Methods
INSERT INTO repayment_methods (code, name, type, receiving_bank, account_number, ifsc_code, branch_location, expected_realization_days, is_active, created_by) VALUES
('RM0001', 'Cash Payment', 'cash', NULL, NULL, NULL, NULL, 0, true, '1'),
('RM0002', 'UPI Payment', 'upi', NULL, NULL, NULL, NULL, 0, true, '1'),
('RM0003', 'HDFC Bank Transfer', 'bank_transfer', 'HDFC Bank', '50200012345678', 'HDFC0001234', 'Chennai Anna Nagar', 1, true, '1'),
('RM0004', 'ICICI Cheque', 'cheque', 'ICICI Bank', '000405001234', 'ICIC0001234', 'Madurai Main Branch', 2, true, '1');

-- Loans (loan_type_code stores the Loan Type ID at time of loan creation for audit trail)
INSERT INTO loans (loan_number, borrower_id, borrower_name, loan_type_id, loan_type_code, loan_type_name, principal_amount, interest_rate, tenure, repayment_frequency, emi_amount, total_interest, total_amount, processing_fee, net_disbursed, disbursement_date, start_date, end_date, status, total_paid, remaining_balance, created_by, created_at) VALUES
('LN00001', 1, 'Prakash Sharma', 2, 'LT0002', 'Daily Collection Loan', 70000.00, 24.00, 100, 'daily', 840.00, 14000.00, 84000.00, 1050.00, 68950.00, '2025-12-16', '2025-12-17', '2026-03-26', 'active', 1680.00, 82320.00, '1', '2025-12-16'),
('LN00002', 2, 'Hanisha Enterprises', 1, 'LT0001', 'Business Loan', 200000.00, 18.00, 12, 'monthly', 18334.00, 20008.00, 220008.00, 4000.00, 196000.00, '2025-11-01', '2025-12-01', '2026-11-01', 'active', 36668.00, 183340.00, '1', '2025-11-01');

-- Collections (CL prefix with 8-digit padding, supports up to 10,000,000 unique collections)
INSERT INTO collections (collection_number, loan_id, loan_number, borrower_id, borrower_name, borrower_phone, collection_date, pay_date, installment_number, expected_amount, collected_amount, balance_amount, payment_mode, transaction_id, realization_date, created_at) VALUES
('CL00000001', 1, 'LN00001', 1, 'Prakash Sharma', '9876543214', '2025-12-17', '2025-12-17', 1, 840.00, 840.00, 0.00, 'cash', NULL, NULL, '2025-12-17'),
('CL00000002', 2, 'LN00002', 2, 'Hanisha Enterprises', '9876543215', '2025-12-19', '2025-12-19', 2, 18334.00, 18334.00, 0.00, 'cheque', 'CHQ123456', '2025-12-21', '2025-12-19'),
('CL00000003', 1, 'LN00001', 1, 'Prakash Sharma', '9876543214', '2025-12-18', '2025-12-18', 2, 840.00, 840.00, 0.00, 'bank_transfer', 'TXN987654321', '2025-12-22', '2025-12-18');

-- Create auto-increment functions for loan_number and collection_number

-- Generate loan number function
CREATE OR REPLACE FUNCTION generate_loan_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.loan_number IS NULL OR NEW.loan_number = '' THEN
        NEW.loan_number := 'LN' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(loan_number FROM 3) AS INTEGER)), 0) + 1 FROM loans)::TEXT, 5, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for loans
CREATE TRIGGER trg_loan_number
BEFORE INSERT ON loans
FOR EACH ROW EXECUTE FUNCTION generate_loan_number();

-- Generate collection number function (CL prefix, 8 digits, supports 10,000,000 unique collections)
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

-- Create trigger for collections
CREATE TRIGGER trg_collection_number
BEFORE INSERT ON collections
FOR EACH ROW EXECUTE FUNCTION generate_collection_number();

-- Generate staff employee code function
CREATE OR REPLACE FUNCTION generate_employee_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.employee_code IS NULL OR NEW.employee_code = '' THEN
        NEW.employee_code := 'EMP' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(employee_code FROM 4) AS INTEGER)), 0) + 1 FROM staff)::TEXT, 3, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for staff
DROP TRIGGER IF EXISTS trg_employee_code ON staff;
CREATE TRIGGER trg_employee_code
BEFORE INSERT ON staff
FOR EACH ROW EXECUTE FUNCTION generate_employee_code();

-- Generate borrower ID function (format: BR0001 - displayed as "Borrower ID" in UI)
-- Note: The column is named 'code' but is displayed as 'Borrower ID' to users
CREATE OR REPLACE FUNCTION generate_borrower_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.code IS NULL OR NEW.code = '' THEN
        NEW.code := 'BR' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 3) AS INTEGER)), 0) + 1 FROM borrowers)::TEXT, 4, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for borrowers
DROP TRIGGER IF EXISTS trg_borrower_code ON borrowers;
CREATE TRIGGER trg_borrower_code
BEFORE INSERT ON borrowers
FOR EACH ROW EXECUTE FUNCTION generate_borrower_code();

-- Generate Loan Type ID function (format: LT0001 - displayed as "Loan Type ID" in UI)
-- Max 1000 loan types supported (LT0001 - LT1000)
CREATE OR REPLACE FUNCTION generate_loan_type_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.code IS NULL OR NEW.code = '' THEN
        NEW.code := 'LT' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(code FROM 3) AS INTEGER)), 0) + 1 FROM loan_types)::TEXT, 4, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for loan_types
DROP TRIGGER IF EXISTS trg_loan_type_code ON loan_types;
CREATE TRIGGER trg_loan_type_code
BEFORE INSERT ON loan_types
FOR EACH ROW EXECUTE FUNCTION generate_loan_type_code();

-- Audit Logs table for tracking all system activities
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    user_name VARCHAR(255),
    user_role VARCHAR(100),
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(50),
    entity_name VARCHAR(255),
    old_values JSONB,
    new_values JSONB,
    changes JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    request_method VARCHAR(10),
    request_path VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_id ON audit_logs(entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity_lookup ON audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_activity ON audit_logs(user_id, created_at DESC);

-- Comments for documentation
COMMENT ON TABLE audit_logs IS 'Stores audit trail for all system activities';
COMMENT ON COLUMN audit_logs.action IS 'CREATE, UPDATE, DELETE, VIEW, LOGIN, LOGOUT, EXPORT, etc.';
COMMENT ON COLUMN audit_logs.entity_type IS 'borrower, loan, collection, staff, loan_type, repayment_method, report, system';
COMMENT ON COLUMN audit_logs.old_values IS 'Previous state of the entity (for UPDATE/DELETE)';
COMMENT ON COLUMN audit_logs.new_values IS 'New state of the entity (for CREATE/UPDATE)';
COMMENT ON COLUMN audit_logs.changes IS 'Summary of changed fields with old and new values';

-- Set username for any staff that don't have one yet
UPDATE staff SET username = LOWER(REPLACE(full_name, ' ', '')), password_hash = 'staff123' WHERE username IS NULL;
