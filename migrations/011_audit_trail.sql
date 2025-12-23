-- Migration: 011_audit_trail.sql
-- Purpose: Create audit trail system for tracking all user actions
-- Created: 2024-12-23

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    
    -- Who performed the action
    user_id INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    user_name VARCHAR(255),  -- Stored separately in case user is deleted
    
    -- What action was performed
    action VARCHAR(50) NOT NULL,  -- CREATE, UPDATE, DELETE, VIEW, LOGIN, LOGOUT, EXPORT, etc.
    entity_type VARCHAR(50) NOT NULL,  -- borrower, loan, collection, staff, loan_type, etc.
    entity_id INTEGER,  -- ID of the affected record (nullable for bulk operations)
    entity_name VARCHAR(255),  -- Human-readable identifier (e.g., borrower name, loan code)
    
    -- Details of the change
    old_values JSONB,  -- Previous values (for UPDATE/DELETE)
    new_values JSONB,  -- New values (for CREATE/UPDATE)
    changes JSONB,  -- Summary of what changed (for UPDATE)
    
    -- Context
    ip_address VARCHAR(45),  -- Supports IPv6
    user_agent TEXT,
    request_method VARCHAR(10),
    request_path VARCHAR(500),
    
    -- Additional metadata
    notes TEXT,  -- Optional notes or reason for the action
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for common queries
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_entity_id ON audit_logs(entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Composite index for filtering by entity
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

-- Composite index for user activity queries
CREATE INDEX idx_audit_logs_user_activity ON audit_logs(user_id, created_at DESC);

-- Add comment to table
COMMENT ON TABLE audit_logs IS 'Audit trail for tracking all user actions in the system';

-- Add comments to columns
COMMENT ON COLUMN audit_logs.action IS 'Type of action: CREATE, UPDATE, DELETE, VIEW, LOGIN, LOGOUT, EXPORT, PRINT, APPROVE, REJECT';
COMMENT ON COLUMN audit_logs.entity_type IS 'Type of entity: borrower, loan, collection, staff, loan_type, repayment_method, report';
COMMENT ON COLUMN audit_logs.old_values IS 'Complete record state before the change (JSON)';
COMMENT ON COLUMN audit_logs.new_values IS 'Complete record state after the change (JSON)';
COMMENT ON COLUMN audit_logs.changes IS 'Summary of changed fields with old and new values (JSON)';
