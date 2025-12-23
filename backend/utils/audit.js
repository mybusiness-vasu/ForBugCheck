/**
 * Audit Trail Utility
 * Handles logging of all user actions for audit purposes
 */

import { pool } from '../db.js';

/**
 * Action types for audit logging
 */
const AuditActions = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  VIEW: 'VIEW',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  EXPORT: 'EXPORT',
  PRINT: 'PRINT',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT',
  BULK_CREATE: 'BULK_CREATE',
  BULK_UPDATE: 'BULK_UPDATE',
  BULK_DELETE: 'BULK_DELETE'
};

/**
 * Entity types for audit logging
 */
const EntityTypes = {
  BORROWER: 'borrower',
  LOAN: 'loan',
  COLLECTION: 'collection',
  STAFF: 'staff',
  LOAN_TYPE: 'loan_type',
  REPAYMENT_METHOD: 'repayment_method',
  REPORT: 'report',
  SYSTEM: 'system'
};

/**
 * Extract request context for audit logging
 * @param {Object} req - Express request object
 * @returns {Object} Request context
 */
function extractRequestContext(req) {
  return {
    ip_address: req.ip || req.connection?.remoteAddress || req.headers['x-forwarded-for']?.split(',')[0] || null,
    user_agent: req.headers['user-agent'] || null,
    request_method: req.method || null,
    request_path: req.originalUrl || req.path || null
  };
}

/**
 * Extract user info from request (from auth middleware or headers)
 * @param {Object} req - Express request object
 * @returns {Object} User info
 */
function extractUserInfo(req) {
  // If user is attached by auth middleware
  if (req.user) {
    return {
      user_id: req.user.id || null,
      user_name: req.user.name || req.user.fullName || req.user.username || null,
      user_role: req.user.role || null
    };
  }
  
  // Fallback: try to get from headers (sent by frontend)
  const userId = req.headers['x-user-id'];
  const userName = req.headers['x-user-name'];
  const userRole = req.headers['x-user-role'];
  
  return {
    user_id: userId ? (isNaN(parseInt(userId)) ? userId : parseInt(userId)) : null,
    user_name: userName ? decodeURIComponent(userName) : null,
    user_role: userRole ? decodeURIComponent(userRole) : null
  };
}

/**
 * Calculate changes between old and new values
 * @param {Object} oldValues - Previous values
 * @param {Object} newValues - New values
 * @returns {Object} Changes object with field names and their old/new values
 */
function calculateChanges(oldValues, newValues) {
  if (!oldValues || !newValues) return null;
  
  const changes = {};
  const allKeys = new Set([...Object.keys(oldValues), ...Object.keys(newValues)]);
  
  for (const key of allKeys) {
    // Skip internal fields
    if (['created_at', 'updated_at', 'id'].includes(key)) continue;
    
    const oldVal = oldValues[key];
    const newVal = newValues[key];
    
    // Compare values (handle null, undefined, and type differences)
    const oldNormalized = oldVal === undefined ? null : oldVal;
    const newNormalized = newVal === undefined ? null : newVal;
    
    // Deep comparison for objects/arrays
    const oldStr = JSON.stringify(oldNormalized);
    const newStr = JSON.stringify(newNormalized);
    
    if (oldStr !== newStr) {
      changes[key] = {
        old: oldNormalized,
        new: newNormalized
      };
    }
  }
  
  return Object.keys(changes).length > 0 ? changes : null;
}

/**
 * Sanitize sensitive data before logging
 * @param {Object} data - Data to sanitize
 * @returns {Object} Sanitized data
 */
function sanitizeData(data) {
  if (!data) return data;
  
  const sensitiveFields = ['password', 'password_hash', 'token', 'secret', 'pin'];
  const sanitized = { ...data };
  
  for (const field of sensitiveFields) {
    if (sanitized[field] !== undefined) {
      sanitized[field] = '[REDACTED]';
    }
  }
  
  return sanitized;
}

/**
 * Log an audit entry
 * @param {Object} options - Audit log options
 * @param {Object} options.req - Express request object (optional)
 * @param {string} options.action - Action type (CREATE, UPDATE, DELETE, etc.)
 * @param {string} options.entityType - Entity type (borrower, loan, etc.)
 * @param {number} options.entityId - ID of the affected entity (optional)
 * @param {string} options.entityName - Human-readable name (optional)
 * @param {Object} options.oldValues - Previous values (optional)
 * @param {Object} options.newValues - New values (optional)
 * @param {Object} options.changes - Explicit changes object (optional, used when oldValues/newValues not provided)
 * @param {number} options.userId - User ID (optional, extracted from req if not provided)
 * @param {string} options.userName - User name (optional, extracted from req if not provided)
 * @param {string} options.notes - Additional notes (optional)
 * @returns {Promise<Object>} Created audit log entry
 */
async function logAudit({
  req = null,
  action,
  entityType,
  entityId = null,
  entityName = null,
  oldValues = null,
  newValues = null,
  changes = null,
  userId = null,
  userName = null,
  userRole = null,
  notes = null
}) {
  try {
    // Extract context from request if provided
    const requestContext = req ? extractRequestContext(req) : {};
    const userInfo = req ? extractUserInfo(req) : {};
    
    // Use provided user info or extracted from request
    let rawUserId = userId !== null ? userId : userInfo.user_id;
    const finalUserName = userName !== null ? userName : userInfo.user_name;
    const finalUserRole = userRole !== null ? userRole : userInfo.user_role;
    
    // Ensure userId is a valid integer for foreign key constraint, or null
    // The audit_logs.user_id has FK to staff.id, so it must be an integer or null
    let finalUserId = null;
    if (rawUserId !== null && rawUserId !== undefined) {
      const parsed = parseInt(rawUserId, 10);
      if (!isNaN(parsed) && parsed > 0) {
        finalUserId = parsed;
      }
    }
    
    // Sanitize sensitive data
    const sanitizedOldValues = sanitizeData(oldValues);
    const sanitizedNewValues = sanitizeData(newValues);
    
    // Calculate changes for UPDATE actions
    // Use provided changes if available, otherwise calculate from old/new values
    let finalChanges = null;
    if (action === AuditActions.UPDATE) {
      if (changes) {
        finalChanges = changes;
      } else {
        finalChanges = calculateChanges(sanitizedOldValues, sanitizedNewValues);
      }
    }
    
    const query = `
      INSERT INTO audit_logs (
        user_id, user_name, user_role, action, entity_type, entity_id, entity_name,
        old_values, new_values, changes,
        ip_address, user_agent, request_method, request_path, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *
    `;
    
    const values = [
      finalUserId,
      finalUserName,
      finalUserRole,
      action,
      entityType,
      entityId,
      entityName,
      sanitizedOldValues ? JSON.stringify(sanitizedOldValues) : null,
      sanitizedNewValues ? JSON.stringify(sanitizedNewValues) : null,
      finalChanges ? JSON.stringify(finalChanges) : null,
      requestContext.ip_address || null,
      requestContext.user_agent || null,
      requestContext.request_method || null,
      requestContext.request_path || null,
      notes
    ];
    
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    // Log error but don't throw - audit should not break main functionality
    console.error('Audit logging error:', error.message);
    return null;
  }
}

/**
 * Get audit logs with filtering and pagination
 * @param {Object} options - Query options
 * @returns {Promise<Object>} Audit logs with pagination info
 */
async function getAuditLogs({
  entityType = null,
  entityId = null,
  action = null,
  userId = null,
  startDate = null,
  endDate = null,
  page = 1,
  limit = 50,
  sortBy = 'created_at',
  sortOrder = 'DESC'
}) {
  try {
    const conditions = [];
    const values = [];
    let paramIndex = 1;
    
    if (entityType) {
      conditions.push(`entity_type = $${paramIndex++}`);
      values.push(entityType);
    }
    
    if (entityId) {
      conditions.push(`entity_id = $${paramIndex++}`);
      values.push(entityId);
    }
    
    if (action) {
      conditions.push(`action = $${paramIndex++}`);
      values.push(action);
    }
    
    if (userId) {
      conditions.push(`user_id = $${paramIndex++}`);
      values.push(userId);
    }
    
    if (startDate) {
      conditions.push(`created_at >= $${paramIndex++}`);
      values.push(startDate);
    }
    
    if (endDate) {
      conditions.push(`created_at <= $${paramIndex++}`);
      values.push(endDate);
    }
    
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    
    // Validate sort parameters to prevent SQL injection
    const validSortColumns = ['created_at', 'action', 'entity_type', 'user_name'];
    const validSortOrders = ['ASC', 'DESC'];
    const safeSortBy = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const safeSortOrder = validSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';
    
    // Get total count
    const countQuery = `SELECT COUNT(*) FROM audit_logs ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].count);
    
    // Get paginated results
    const offset = (page - 1) * limit;
    const dataQuery = `
      SELECT * FROM audit_logs 
      ${whereClause}
      ORDER BY ${safeSortBy} ${safeSortOrder}
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `;
    values.push(limit, offset);
    
    const dataResult = await pool.query(dataQuery, values);
    
    return {
      data: dataResult.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    console.error('Error fetching audit logs:', error.message);
    throw error;
  }
}

/**
 * Get audit history for a specific entity
 * @param {string} entityType - Entity type
 * @param {number} entityId - Entity ID
 * @returns {Promise<Array>} Audit history
 */
async function getEntityHistory(entityType, entityId) {
  try {
    const query = `
      SELECT * FROM audit_logs 
      WHERE entity_type = $1 AND entity_id = $2
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [entityType, entityId]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching entity history:', error.message);
    throw error;
  }
}

/**
 * Get recent activity for a user
 * @param {number} userId - User ID
 * @param {number} limit - Max records to return
 * @returns {Promise<Array>} Recent activity
 */
async function getUserActivity(userId, limit = 50) {
  try {
    const query = `
      SELECT * FROM audit_logs 
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;
    const result = await pool.query(query, [userId, limit]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching user activity:', error.message);
    throw error;
  }
}

/**
 * Get recent activity across all users (for dashboard)
 * @param {number} limit - Max records to return
 * @returns {Promise<Array>} Recent activity
 */
async function getRecentActivity(limit = 10) {
  try {
    const query = `
      SELECT 
        id, user_id, user_name, action, entity_type, entity_id, entity_name,
        created_at
      FROM audit_logs 
      ORDER BY created_at DESC
      LIMIT $1
    `;
    const result = await pool.query(query, [limit]);
    return result.rows;
  } catch (error) {
    console.error('Error fetching recent activity:', error.message);
    throw error;
  }
}

/**
 * Human-readable action labels for non-technical users
 */
const ACTION_LABELS = {
  CREATE: 'Created',
  UPDATE: 'Modified',
  DELETE: 'Removed',
  VIEW: 'Viewed',
  LOGIN: 'Logged In',
  LOGOUT: 'Logged Out',
  EXPORT: 'Exported',
  PRINT: 'Printed',
  APPROVE: 'Approved',
  REJECT: 'Rejected',
  BULK_CREATE: 'Bulk Created',
  BULK_UPDATE: 'Bulk Modified',
  BULK_DELETE: 'Bulk Removed'
};

/**
 * Human-readable entity type labels
 */
const ENTITY_LABELS = {
  borrower: 'Borrower',
  loan: 'Loan',
  collection: 'Payment Collection',
  staff: 'Staff Member',
  loan_type: 'Loan Type',
  repayment_method: 'Repayment Method',
  report: 'Report',
  system: 'System'
};

/**
 * Format date for lawyer-friendly display
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date like "23 Dec 2025, 11:30 AM"
 */
function formatDateForExport(date) {
  if (!date) return '';
  const d = new Date(date);
  const day = d.getDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
}

/**
 * Escape CSV value properly (handle quotes, newlines)
 * @param {any} value - Value to escape
 * @returns {string} Escaped CSV value
 */
function escapeCSV(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  // If contains comma, newline, or quote, wrap in quotes and escape internal quotes
  if (str.includes(',') || str.includes('\n') || str.includes('"') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

/**
 * Format old/new values for CSV in a readable way
 * @param {Object} values - Object with field values
 * @param {string} action - Action type
 * @returns {string} Formatted values
 */
function formatValuesForCSV(values, action) {
  if (!values || typeof values !== 'object') return '';
  
  const lines = [];
  for (const [key, val] of Object.entries(values)) {
    // Skip internal/technical fields
    if (['id', 'created_at', 'updated_at', 'password', 'password_hash'].includes(key)) continue;
    
    // Format key to readable form (snake_case to Title Case)
    const readableKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    
    // Format value
    let formattedVal = val;
    if (val === null || val === undefined) {
      formattedVal = '(empty)';
    } else if (typeof val === 'boolean') {
      formattedVal = val ? 'Yes' : 'No';
    } else if (val instanceof Date || (typeof val === 'string' && val.match(/^\d{4}-\d{2}-\d{2}/))) {
      formattedVal = formatDateForExport(val);
    }
    
    lines.push(`${readableKey}: ${formattedVal}`);
  }
  return lines.join('\n');
}

/**
 * Format changes for CSV in a readable way  
 * @param {Object} changes - Changes object with old/new values
 * @returns {Object} Object with oldValues and newValues strings
 */
function formatChangesForCSV(changes) {
  if (!changes || typeof changes !== 'object') {
    return { oldValues: '', newValues: '' };
  }
  
  const oldLines = [];
  const newLines = [];
  
  for (const [key, change] of Object.entries(changes)) {
    // Format key to readable form
    const readableKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    
    // Format old value
    let oldVal = change.old;
    if (oldVal === null || oldVal === undefined) oldVal = '(empty)';
    else if (typeof oldVal === 'boolean') oldVal = oldVal ? 'Yes' : 'No';
    
    // Format new value
    let newVal = change.new;
    if (newVal === null || newVal === undefined) newVal = '(empty)';
    else if (typeof newVal === 'boolean') newVal = newVal ? 'Yes' : 'No';
    
    oldLines.push(`${readableKey}: ${oldVal}`);
    newLines.push(`${readableKey}: ${newVal}`);
  }
  
  return {
    oldValues: oldLines.join('\n'),
    newValues: newLines.join('\n')
  };
}

/**
 * Export audit logs to CSV format (lawyer-friendly)
 * @param {Object} filters - Same filters as getAuditLogs
 * @returns {Promise<string>} CSV string
 */
async function exportAuditLogs(filters = {}) {
  try {
    // Get all logs without pagination for export
    const result = await getAuditLogs({ ...filters, page: 1, limit: 10000 });
    const logs = result.data || [];
    
    if (logs.length === 0) {
      return 'No audit records found for the selected criteria.';
    }
    
    // CSV headers - lawyer-friendly column names
    const headers = [
      'Date & Time',
      'Performed By User',
      "Performed User's Role",
      'Action Taken',
      'Record Type',
      'Record Name/ID',
      'Previous Values',
      'New Values',
      'Notes',
      'IP Address'
    ];
    
    // Convert logs to CSV rows
    const rows = logs.map(log => {
      // Get human-readable action
      const actionLabel = ACTION_LABELS[log.action] || log.action;
      
      // Get human-readable entity type
      const entityLabel = ENTITY_LABELS[log.entity_type] || log.entity_type;
      
      // Format performer info
      const performer = log.user_name || 'System';
      const role = log.user_role || '-';
      
      // Format record identifier
      const recordName = log.entity_name || (log.entity_id ? `ID: ${log.entity_id}` : '-');
      
      // Format old/new values based on action
      let oldValues = '';
      let newValues = '';
      
      if (log.action === 'UPDATE' && log.changes) {
        const formatted = formatChangesForCSV(log.changes);
        oldValues = formatted.oldValues;
        newValues = formatted.newValues;
      } else if (log.action === 'CREATE' && log.new_values) {
        newValues = formatValuesForCSV(log.new_values, 'CREATE');
      } else if (log.action === 'DELETE' && log.old_values) {
        oldValues = formatValuesForCSV(log.old_values, 'DELETE');
      }
      
      return [
        escapeCSV(formatDateForExport(log.created_at)),
        escapeCSV(performer),
        escapeCSV(role),
        escapeCSV(actionLabel),
        escapeCSV(entityLabel),
        escapeCSV(recordName),
        escapeCSV(oldValues),
        escapeCSV(newValues),
        escapeCSV(log.notes || ''),
        escapeCSV(log.ip_address || '')
      ].join(',');
    });
    
    return [headers.join(','), ...rows].join('\n');
  } catch (error) {
    console.error('Error exporting audit logs:', error.message);
    throw error;
  }
}

export {
  AuditActions,
  EntityTypes,
  logAudit,
  getAuditLogs,
  getEntityHistory,
  getUserActivity,
  getRecentActivity,
  exportAuditLogs,
  calculateChanges,
  extractRequestContext,
  extractUserInfo
};
