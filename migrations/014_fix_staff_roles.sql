-- Migration: Fix staff role constraint to include 'staff' role
-- Date: 2024-12-24
-- Issue: Frontend uses 'staff' role but database only allows 'admin', 'manager', 'field_officer', 'accountant'

-- Drop the existing constraint
ALTER TABLE staff DROP CONSTRAINT IF EXISTS staff_role_check;

-- Add new constraint with 'staff' role included
ALTER TABLE staff ADD CONSTRAINT staff_role_check 
    CHECK (role IN ('admin', 'manager', 'staff', 'field_officer', 'accountant'));

-- Update any existing 'field_officer' roles to 'staff' for consistency (optional)
-- UPDATE staff SET role = 'staff' WHERE role = 'field_officer';

-- Verify the change
-- SELECT DISTINCT role FROM staff;
