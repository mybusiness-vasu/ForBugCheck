-- Add missing auto-increment triggers for loan_number and collection_number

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
DROP TRIGGER IF EXISTS trg_loan_number ON loans;
CREATE TRIGGER trg_loan_number
BEFORE INSERT ON loans
FOR EACH ROW EXECUTE FUNCTION generate_loan_number();
