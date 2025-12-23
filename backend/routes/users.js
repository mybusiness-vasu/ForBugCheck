/**
 * User Management Routes
 * 
 * CRITICAL: These routes handle user CRUD operations with strict RBAC.
 * All modifications to user data must go through these endpoints.
 * 
 * Access Control:
 * - Create User: Admin only
 * - Read Users: Admin (all), Others (self only)
 * - Update User: Admin (all), Others (self, limited fields)
 * - Delete User: Admin only (cannot delete last admin)
 * - Reset Password: Admin only
 * - Change Own Password: Self only
 */

import express from 'express';
import { pool } from '../db.js';
import { 
  successResponse, 
  errorResponse, 
  sendResponse, 
  notFoundResponse,
  validationErrorResponse 
} from '../utils/responses.js';
import { logAudit, AuditActions, EntityTypes } from '../utils/audit.js';
import {
  Roles,
  Permissions,
  authenticate,
  authorize,
  adminOnly,
  selfOrAdmin,
  isAdmin,
  isValidRole,
  isLastAdmin,
  validateAdminExists,
  validateUsername,
  validatePassword,
  validatePhone,
  getRolePermissions
} from '../utils/rbac.js';

const router = express.Router();

// ============================================
// GET ALL USERS
// Admin: sees all users
// Others: sees only themselves
// ============================================
router.get('/', authenticate, async (req, res) => {
  try {
    let query;
    let params = [];
    
    if (isAdmin(req.user.role)) {
      // Admin sees all users
      query = `
        SELECT id, employee_code, username, full_name, role, phone, landline, 
               email, city, address, joining_date, status, created_at
        FROM staff 
        ORDER BY 
          CASE role 
            WHEN 'admin' THEN 1 
            WHEN 'manager' THEN 2 
            ELSE 3 
          END,
          created_at DESC
      `;
    } else {
      // Others see only themselves
      query = `
        SELECT id, employee_code, username, full_name, role, phone, landline, 
               email, city, address, joining_date, status, created_at
        FROM staff 
        WHERE id = $1
      `;
      params = [req.user.id];
    }
    
    const result = await pool.query(query, params);
    
    const users = result.rows.map(row => ({
      id: row.id.toString(),
      employeeCode: row.employee_code,
      username: row.username,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      city: row.city,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
      createdAt: row.created_at
    }));
    
    return sendResponse(res, successResponse(users, 'Users retrieved successfully'));
  } catch (error) {
    console.error('Error fetching users:', error);
    return sendResponse(res, errorResponse('Failed to fetch users', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// GET USER BY ID
// Admin: can view any user
// Others: can only view self
// ============================================
router.get('/:id', authenticate, selfOrAdmin(req => req.params.id), async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `SELECT id, employee_code, username, full_name, role, phone, landline, 
              email, city, address, joining_date, status, created_at
       FROM staff WHERE id = $1`,
      [parseInt(id, 10)]
    );
    
    if (result.rows.length === 0) {
      return sendResponse(res, notFoundResponse('User', id));
    }
    
    const row = result.rows[0];
    const user = {
      id: row.id.toString(),
      employeeCode: row.employee_code,
      username: row.username,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      city: row.city,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
      createdAt: row.created_at
    };
    
    return sendResponse(res, successResponse(user, 'User retrieved successfully'));
  } catch (error) {
    console.error('Error fetching user:', error);
    return sendResponse(res, errorResponse('Failed to fetch user', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// CREATE USER (Admin Only)
// ============================================
router.post('/', authenticate, adminOnly, async (req, res) => {
  try {
    const { 
      username, 
      password, 
      fullName, 
      role, 
      phone, 
      landline, 
      email, 
      city, 
      address, 
      joiningDate 
    } = req.body;
    
    // Validate required fields
    const errors = [];
    
    if (!fullName || fullName.trim().length < 2) {
      errors.push('Full name is required (minimum 2 characters)');
    }
    
    if (!role) {
      errors.push('Role is required');
    } else if (!isValidRole(role)) {
      errors.push(`Invalid role. Must be one of: ${Object.values(Roles).join(', ')}`);
    }
    
    if (!joiningDate) {
      errors.push('Joining date is required');
    }
    
    // Validate username
    const usernameErrors = await validateUsername(username);
    errors.push(...usernameErrors);
    
    // Validate password
    const passwordErrors = validatePassword(password);
    errors.push(...passwordErrors);
    
    // Validate phone
    const phoneErrors = await validatePhone(phone);
    errors.push(...phoneErrors);
    
    // Email format validation (if provided)
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Invalid email format');
    }
    
    if (errors.length > 0) {
      return sendResponse(res, validationErrorResponse(errors));
    }
    
    // Generate employee code
    const codeResult = await pool.query('SELECT COALESCE(MAX(id), 0) + 1 as next_id FROM staff');
    const employeeCode = `EMP${String(codeResult.rows[0].next_id).padStart(3, '0')}`;
    
    // Insert user
    const result = await pool.query(
      `INSERT INTO staff (
        employee_code, username, password_hash, full_name, role, 
        phone, landline, email, city, address, joining_date, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'active')
      RETURNING *`,
      [
        employeeCode, 
        username.toLowerCase(), 
        password, // Note: In production, use bcrypt hash
        fullName.trim(), 
        role, 
        phone, 
        landline || null, 
        email || null, 
        city || null, 
        address || null, 
        joiningDate
      ]
    );
    
    const row = result.rows[0];
    const newUser = {
      id: row.id.toString(),
      employeeCode: row.employee_code,
      username: row.username,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      city: row.city,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
      createdAt: row.created_at
    };
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.CREATE,
      entityType: EntityTypes.STAFF,
      entityId: row.id,
      entityName: `${row.employee_code} - ${row.full_name}`,
      userId: req.user.id,
      userName: req.user.fullName,
      userRole: req.user.role,
      newValues: { ...newUser, password: '******' },
      notes: `User created by admin: ${req.user.fullName}`
    });
    
    return sendResponse(res, { 
      ...successResponse(newUser, 'User created successfully'), 
      statusCode: 201 
    });
  } catch (error) {
    console.error('Error creating user:', error);
    if (error.code === '23505') { // Unique violation
      return sendResponse(res, errorResponse('Username or phone already exists', 'DUPLICATE_ERROR', null, 409));
    }
    return sendResponse(res, errorResponse('Failed to create user', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// UPDATE USER
// Admin: can update any user, all fields
// Others: can update self, limited fields only
// ============================================
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const targetUserId = parseInt(id, 10);
    const isTargetSelf = targetUserId === req.user.id;
    const isUserAdmin = isAdmin(req.user.role);
    
    // Check access
    if (!isUserAdmin && !isTargetSelf) {
      return sendResponse(res, errorResponse(
        'Access denied. You can only update your own profile.',
        'FORBIDDEN',
        null,
        403
      ));
    }
    
    // Fetch current user data
    const currentResult = await pool.query('SELECT * FROM staff WHERE id = $1', [targetUserId]);
    if (currentResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('User', id));
    }
    const currentUser = currentResult.rows[0];
    
    const { 
      username, 
      fullName, 
      role, 
      phone, 
      landline, 
      email, 
      city, 
      address, 
      joiningDate,
      status 
    } = req.body;
    
    const errors = [];
    const updates = {};
    
    // Fields that only admin can update
    const adminOnlyFields = ['role', 'status', 'username', 'joiningDate'];
    
    // Check for admin-only field updates by non-admin
    if (!isUserAdmin) {
      for (const field of adminOnlyFields) {
        if (req.body[field] !== undefined && req.body[field] !== currentUser[field === 'joiningDate' ? 'joining_date' : field]) {
          errors.push(`Only administrators can update ${field}`);
        }
      }
    }
    
    // Validate and collect updates
    
    // Username (admin only)
    if (isUserAdmin && username !== undefined && username !== currentUser.username) {
      const usernameErrors = await validateUsername(username, targetUserId);
      if (usernameErrors.length > 0) {
        errors.push(...usernameErrors);
      } else {
        updates.username = username.toLowerCase();
      }
    }
    
    // Full Name
    if (fullName !== undefined) {
      if (fullName.trim().length < 2) {
        errors.push('Full name must be at least 2 characters');
      } else {
        updates.full_name = fullName.trim();
      }
    }
    
    // Role (admin only, with last admin protection)
    if (isUserAdmin && role !== undefined && role !== currentUser.role) {
      if (!isValidRole(role)) {
        errors.push(`Invalid role. Must be one of: ${Object.values(Roles).join(', ')}`);
      } else {
        // Check if demoting the last admin
        if (currentUser.role === 'admin' && role !== 'admin') {
          const willHaveAdmin = await validateAdminExists(targetUserId);
          if (!willHaveAdmin) {
            errors.push('Cannot demote the last admin. Create another admin first.');
          } else {
            updates.role = role;
          }
        } else {
          updates.role = role;
        }
      }
    }
    
    // Phone
    if (phone !== undefined && phone !== currentUser.phone) {
      const phoneErrors = await validatePhone(phone, targetUserId);
      if (phoneErrors.length > 0) {
        errors.push(...phoneErrors);
      } else {
        updates.phone = phone;
      }
    }
    
    // Optional fields
    if (landline !== undefined) updates.landline = landline || null;
    if (email !== undefined) {
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push('Invalid email format');
      } else {
        updates.email = email || null;
      }
    }
    if (city !== undefined) updates.city = city || null;
    if (address !== undefined) updates.address = address || null;
    
    // Joining Date (admin only)
    if (isUserAdmin && joiningDate !== undefined) {
      updates.joining_date = joiningDate;
    }
    
    // Status (admin only, with last admin protection)
    if (isUserAdmin && status !== undefined && status !== currentUser.status) {
      if (!['active', 'inactive'].includes(status)) {
        errors.push('Invalid status. Must be active or inactive');
      } else if (status === 'inactive' && currentUser.role === 'admin') {
        // Check if deactivating the last admin
        const willHaveAdmin = await validateAdminExists(targetUserId);
        if (!willHaveAdmin) {
          errors.push('Cannot deactivate the last admin. Create another admin first.');
        } else {
          updates.status = status;
        }
      } else {
        updates.status = status;
      }
    }
    
    if (errors.length > 0) {
      return sendResponse(res, validationErrorResponse(errors));
    }
    
    if (Object.keys(updates).length === 0) {
      return sendResponse(res, errorResponse('No valid fields to update', 'INVALID_REQUEST', null, 400));
    }
    
    // Build update query
    const setClauses = [];
    const values = [];
    let paramIndex = 1;
    
    for (const [field, value] of Object.entries(updates)) {
      setClauses.push(`${field} = $${paramIndex}`);
      values.push(value);
      paramIndex++;
    }
    
    values.push(targetUserId);
    
    const result = await pool.query(
      `UPDATE staff SET ${setClauses.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    
    const row = result.rows[0];
    const updatedUser = {
      id: row.id.toString(),
      employeeCode: row.employee_code,
      username: row.username,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      city: row.city,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
      createdAt: row.created_at
    };
    
    // Build old values for audit
    const oldUser = {
      id: currentUser.id.toString(),
      employeeCode: currentUser.employee_code,
      username: currentUser.username,
      fullName: currentUser.full_name,
      role: currentUser.role,
      phone: currentUser.phone,
      landline: currentUser.landline,
      email: currentUser.email,
      city: currentUser.city,
      address: currentUser.address,
      joiningDate: currentUser.joining_date,
      status: currentUser.status
    };
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.STAFF,
      entityId: row.id,
      entityName: `${row.employee_code} - ${row.full_name}`,
      userId: req.user.id,
      userName: req.user.fullName,
      userRole: req.user.role,
      oldValues: oldUser,
      newValues: updatedUser,
      notes: isTargetSelf ? 'Self profile update' : `Updated by admin: ${req.user.fullName}`
    });
    
    return sendResponse(res, successResponse(updatedUser, 'User updated successfully'));
  } catch (error) {
    console.error('Error updating user:', error);
    if (error.code === '23505') {
      return sendResponse(res, errorResponse('Username or phone already exists', 'DUPLICATE_ERROR', null, 409));
    }
    return sendResponse(res, errorResponse('Failed to update user', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// DELETE USER (Admin Only)
// Cannot delete last admin
// Cannot delete self
// ============================================
router.delete('/:id', authenticate, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const targetUserId = parseInt(id, 10);
    
    // Cannot delete self
    if (targetUserId === req.user.id) {
      return sendResponse(res, errorResponse(
        'Cannot delete your own account. Ask another admin to do it.',
        'SELF_DELETE_FORBIDDEN',
        null,
        403
      ));
    }
    
    // Fetch user to delete
    const userResult = await pool.query('SELECT * FROM staff WHERE id = $1', [targetUserId]);
    if (userResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('User', id));
    }
    const userToDelete = userResult.rows[0];
    
    // Cannot delete last admin
    if (userToDelete.role === 'admin') {
      const isLast = await isLastAdmin(targetUserId);
      if (isLast) {
        return sendResponse(res, errorResponse(
          'Cannot delete the last admin. Create another admin first.',
          'LAST_ADMIN_DELETE_FORBIDDEN',
          null,
          403
        ));
      }
    }
    
    // Delete user
    await pool.query('DELETE FROM staff WHERE id = $1', [targetUserId]);
    
    // Audit log
    const deletedUser = {
      id: userToDelete.id.toString(),
      employeeCode: userToDelete.employee_code,
      username: userToDelete.username,
      fullName: userToDelete.full_name,
      role: userToDelete.role,
      phone: userToDelete.phone,
      email: userToDelete.email,
      status: userToDelete.status
    };
    
    await logAudit({
      req,
      action: AuditActions.DELETE,
      entityType: EntityTypes.STAFF,
      entityId: targetUserId,
      entityName: `${userToDelete.employee_code} - ${userToDelete.full_name}`,
      userId: req.user.id,
      userName: req.user.fullName,
      userRole: req.user.role,
      oldValues: deletedUser,
      notes: `User deleted by admin: ${req.user.fullName}`
    });
    
    return sendResponse(res, successResponse(null, 'User deleted successfully'));
  } catch (error) {
    console.error('Error deleting user:', error);
    return sendResponse(res, errorResponse('Failed to delete user', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// RESET PASSWORD (Admin Only)
// Admin can reset any user's password
// ============================================
router.post('/:id/reset-password', authenticate, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    const targetUserId = parseInt(id, 10);
    
    // Validate password
    const passwordErrors = validatePassword(newPassword);
    if (passwordErrors.length > 0) {
      return sendResponse(res, validationErrorResponse(passwordErrors));
    }
    
    // Check user exists
    const userResult = await pool.query(
      'SELECT id, employee_code, full_name, role FROM staff WHERE id = $1',
      [targetUserId]
    );
    
    if (userResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('User', id));
    }
    
    const targetUser = userResult.rows[0];
    
    // Update password
    await pool.query(
      'UPDATE staff SET password_hash = $1 WHERE id = $2',
      [newPassword, targetUserId] // Note: In production, use bcrypt hash
    );
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.STAFF,
      entityId: targetUserId,
      entityName: `${targetUser.employee_code} - ${targetUser.full_name}`,
      userId: req.user.id,
      userName: req.user.fullName,
      userRole: req.user.role,
      changes: { password: { old: '******', new: '******' } },
      notes: `Password reset by admin: ${req.user.fullName}`
    });
    
    return sendResponse(res, successResponse(null, 'Password reset successfully'));
  } catch (error) {
    console.error('Error resetting password:', error);
    return sendResponse(res, errorResponse('Failed to reset password', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// CHANGE OWN PASSWORD
// User can only change their own password
// Requires current password verification
// ============================================
router.post('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return sendResponse(res, validationErrorResponse(['Current password and new password are required']));
    }
    
    // Validate new password
    const passwordErrors = validatePassword(newPassword);
    if (passwordErrors.length > 0) {
      return sendResponse(res, validationErrorResponse(passwordErrors));
    }
    
    if (currentPassword === newPassword) {
      return sendResponse(res, validationErrorResponse(['New password must be different from current password']));
    }
    
    // Verify current password
    const userResult = await pool.query(
      'SELECT id, employee_code, full_name, role, password_hash FROM staff WHERE id = $1',
      [req.user.id]
    );
    
    const user = userResult.rows[0];
    
    if (user.password_hash !== currentPassword) {
      return sendResponse(res, errorResponse('Current password is incorrect', 'INVALID_PASSWORD', null, 400));
    }
    
    // Update password
    await pool.query(
      'UPDATE staff SET password_hash = $1 WHERE id = $2',
      [newPassword, req.user.id]
    );
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.STAFF,
      entityId: req.user.id,
      entityName: `${user.employee_code} - ${user.full_name}`,
      userId: req.user.id,
      userName: req.user.fullName,
      userRole: req.user.role,
      changes: { password: { old: '******', new: '******' } },
      notes: 'Password changed by user'
    });
    
    return sendResponse(res, successResponse(null, 'Password changed successfully'));
  } catch (error) {
    console.error('Error changing password:', error);
    return sendResponse(res, errorResponse('Failed to change password', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// GET USER PERMISSIONS
// Returns permissions for the authenticated user
// ============================================
router.get('/me/permissions', authenticate, async (req, res) => {
  try {
    const permissions = getRolePermissions(req.user.role);
    
    return sendResponse(res, successResponse({
      role: req.user.role,
      permissions
    }, 'Permissions retrieved successfully'));
  } catch (error) {
    console.error('Error fetching permissions:', error);
    return sendResponse(res, errorResponse('Failed to fetch permissions', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// ACTIVATE/DEACTIVATE USER (Admin Only)
// Quick toggle for user status
// ============================================
router.post('/:id/toggle-status', authenticate, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const targetUserId = parseInt(id, 10);
    
    // Cannot toggle own status
    if (targetUserId === req.user.id) {
      return sendResponse(res, errorResponse(
        'Cannot change your own status',
        'SELF_STATUS_FORBIDDEN',
        null,
        403
      ));
    }
    
    // Fetch current status
    const userResult = await pool.query(
      'SELECT id, employee_code, full_name, role, status FROM staff WHERE id = $1',
      [targetUserId]
    );
    
    if (userResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('User', id));
    }
    
    const user = userResult.rows[0];
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    
    // Cannot deactivate last admin
    if (newStatus === 'inactive' && user.role === 'admin') {
      const willHaveAdmin = await validateAdminExists(targetUserId);
      if (!willHaveAdmin) {
        return sendResponse(res, errorResponse(
          'Cannot deactivate the last admin',
          'LAST_ADMIN_DEACTIVATE_FORBIDDEN',
          null,
          403
        ));
      }
    }
    
    // Update status
    await pool.query('UPDATE staff SET status = $1 WHERE id = $2', [newStatus, targetUserId]);
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.STAFF,
      entityId: targetUserId,
      entityName: `${user.employee_code} - ${user.full_name}`,
      userId: req.user.id,
      userName: req.user.fullName,
      userRole: req.user.role,
      changes: { status: { old: user.status, new: newStatus } },
      notes: `User ${newStatus === 'active' ? 'activated' : 'deactivated'} by admin: ${req.user.fullName}`
    });
    
    return sendResponse(res, successResponse(
      { id: user.id.toString(), status: newStatus },
      `User ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`
    ));
  } catch (error) {
    console.error('Error toggling user status:', error);
    return sendResponse(res, errorResponse('Failed to toggle user status', 'DATABASE_ERROR', error.message));
  }
});

export default router;
