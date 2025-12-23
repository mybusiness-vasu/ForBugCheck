-- Migration: Add authentication fields to staff table
-- Date: 2024-12-24

-- Add username and password_hash columns to staff table
ALTER TABLE staff ADD COLUMN IF NOT EXISTS username VARCHAR(50) UNIQUE;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

-- Update existing staff with default credentials
-- Default password is 'staff123' (bcrypt hash would be used in production)
-- For demo purposes, we store plain text but mark it for hashing
UPDATE staff SET 
    username = LOWER(REPLACE(full_name, ' ', '')),
    password_hash = 'staff123'
WHERE username IS NULL;

-- Create index for username lookup
CREATE INDEX IF NOT EXISTS idx_staff_username ON staff(username);

-- Insert default admin if not exists
INSERT INTO staff (employee_code, full_name, role, phone, joining_date, status, username, password_hash)
SELECT 'EMP001', 'System Administrator', 'admin', '9876543210', CURRENT_DATE, 'active', 'admin', 'admin123'
WHERE NOT EXISTS (SELECT 1 FROM staff WHERE username = 'admin');
