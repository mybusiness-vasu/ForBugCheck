import express from 'express';
import { pool } from './db.js';
import { 
  successResponse, 
  errorResponse, 
  sendResponse, 
  notFoundResponse,
  validationErrorResponse,
  conflictResponse 
} from './utils/responses.js';
import { validateBorrower, validateLoanType, validateLoan, validateCollection } from './utils/validation.js';
import { logAudit, AuditActions, EntityTypes, exportAuditLogs, getAuditLogs } from './utils/audit.js';
import userRoutes from './routes/users.js';

const router = express.Router();

// Mount user management routes
router.use('/users', userRoutes);

// ============================================
// Health Check Endpoint (for CI/CD)
// ============================================
router.get('/health', async (req, res) => {
  try {
    // Check database connection
    const dbResult = await pool.query('SELECT 1 as health');
    
    return sendResponse(res, successResponse({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: dbResult.rows.length > 0 ? 'connected' : 'disconnected',
      version: process.env.npm_package_version || '1.0.0'
    }, 'Service is healthy'));
  } catch (error) {
    console.error('Health check failed:', error);
    return res.status(503).json({
      success: false,
      statusCode: 503,
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Health check failed',
        details: error.message
      }
    });
  }
});

// ============ BORROWERS ============

// Get all borrowers
router.get('/borrowers', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM borrowers ORDER BY created_at DESC');
    const borrowers = result.rows.map(row => ({
      id: row.id.toString(),
      code: row.code,
      fullName: row.full_name,
      displayName: row.display_name,
      fatherName: row.father_name,
      borrowerType: row.borrower_type || 'individual',
      gender: row.gender,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      govtId: row.govt_id,
      pan: row.pan,
      gstNumber: row.gst_number,
      primaryContactName: row.primary_contact_name,
      primaryContactGovtId: row.primary_contact_govt_id,
      primaryContactPan: row.primary_contact_pan,
      address: row.address,
      city: row.city,
      state: row.state,
      pinCode: row.pin_code,
      status: row.status,
      statusRemarks: row.status_remarks,
      statusDate: row.status_date,
      foreClosureStatus: row.foreclosure_status,
      foreClosureRemarks: row.foreclosure_remarks,
      createdAt: row.created_at,
      createdBy: row.created_by,
    }));
    return sendResponse(res, successResponse(borrowers, 'Borrowers retrieved successfully'));
  } catch (error) {
    console.error('Error fetching borrowers:', error);
    return sendResponse(res, errorResponse('Failed to fetch borrowers', 'DATABASE_ERROR', error.message));
  }
});

// Add borrower
router.post('/borrowers', async (req, res) => {
  try {
    const { fullName, displayName, fatherName, borrowerType, gender, phone, landline, email, govtId, pan, gstNumber,
            primaryContactName, primaryContactGovtId, primaryContactPan, address, city, state, pinCode, 
            status, statusRemarks, foreClosureStatus, foreClosureRemarks, createdBy } = req.body;
    
    // Validate input (validation disabled, allows all data)
    const validation = validateBorrower({}, false);
    if (!validation.isValid) {
      return sendResponse(res, validationErrorResponse(validation.getErrors()));
    }
    
    // Borrower status is mandatory - default to 'active' if not provided
    const borrowerStatus = status || 'active';
    
    // Gender is mandatory - default to 'other' for company borrowers or if not provided
    const borrowerGender = gender || (borrowerType === 'company' ? 'other' : 'male');
    
    // Display name defaults to full name if not provided
    const borrowerDisplayName = displayName || fullName || '';
    
    // Other optional field defaults
    const borrowerAddress = address || '';
    const borrowerCity = city || '';
    const borrowerState = state || '';
    const borrowerPinCode = pinCode || '';
    
    // Check for existing phone
    if (phone) {
      const existingPhone = await pool.query('SELECT id FROM borrowers WHERE phone = $1', [phone]);
      if (existingPhone.rows.length > 0) {
        return sendResponse(res, conflictResponse('phone', phone, 'A borrower with this phone number already exists'));
      }
    }
    
    // Get next Borrower ID using MAX id to avoid duplicates (max 10000 borrowers)
    const codeResult = await pool.query('SELECT COALESCE(MAX(id), 0) + 1 as next_id FROM borrowers');
    const nextId = codeResult.rows[0].next_id;
    if (nextId > 10000) {
      return sendResponse(res, errorResponse('Maximum borrower limit (10000) reached', 'LIMIT_EXCEEDED'));
    }
    const code = `BR${String(nextId).padStart(4, '0')}`; // This is the Borrower ID (format: BR0001)
    
    const result = await pool.query(
      `INSERT INTO borrowers (code, full_name, display_name, father_name, borrower_type, gender, phone, landline,
                              email, govt_id, pan, gst_number, primary_contact_name, primary_contact_govt_id,
                              primary_contact_pan, address, city, state, pin_code, status, status_remarks,
                              foreclosure_status, foreclosure_remarks, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
       RETURNING *`,
      [code, fullName, borrowerDisplayName, fatherName, borrowerType || 'individual', borrowerGender, phone, landline,
       email, govtId, pan, gstNumber, primaryContactName, primaryContactGovtId, primaryContactPan,
       borrowerAddress, borrowerCity, borrowerState, borrowerPinCode, borrowerStatus, statusRemarks,
       foreClosureStatus, foreClosureRemarks, createdBy || '1']
    );
    
    const row = result.rows[0];
    const borrower = {
      id: row.id.toString(),
      code: row.code,
      fullName: row.full_name,
      displayName: row.display_name,
      fatherName: row.father_name,
      borrowerType: row.borrower_type || 'individual',
      gender: row.gender,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      govtId: row.govt_id,
      pan: row.pan,
      gstNumber: row.gst_number,
      primaryContactName: row.primary_contact_name,
      primaryContactGovtId: row.primary_contact_govt_id,
      primaryContactPan: row.primary_contact_pan,
      address: row.address,
      city: row.city,
      state: row.state,
      pinCode: row.pin_code,
      status: row.status,
      statusRemarks: row.status_remarks,
      foreClosureStatus: row.foreclosure_status,
      foreClosureRemarks: row.foreclosure_remarks,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.CREATE,
      entityType: EntityTypes.BORROWER,
      entityId: row.id,
      entityName: `${row.code} - ${row.full_name}`,
      newValues: borrower
    });
    
    return sendResponse(res, { ...successResponse(borrower, 'Borrower created successfully'), statusCode: 201 });
  } catch (error) {
    console.error('Error adding borrower:', error);
    return sendResponse(res, errorResponse('Failed to add borrower', 'DATABASE_ERROR', error.message));
  }
});

// Update borrower
router.put('/borrowers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Fetch old values for audit
    const oldResult = await pool.query('SELECT * FROM borrowers WHERE id = $1', [id]);
    if (oldResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Borrower', id));
    }
    const oldRow = oldResult.rows[0];
    
    // Build field mapping - all frontend fields
    const fieldMap = {
      fullName: 'full_name',
      displayName: 'display_name',
      fatherName: 'father_name',
      borrowerType: 'borrower_type',
      gender: 'gender',
      phone: 'phone',
      landline: 'landline',
      email: 'email',
      govtId: 'govt_id',
      pan: 'pan',
      gstNumber: 'gst_number',
      primaryContactName: 'primary_contact_name',
      primaryContactGovtId: 'primary_contact_govt_id',
      primaryContactPan: 'primary_contact_pan',
      address: 'address',
      city: 'city',
      state: 'state',
      pinCode: 'pin_code',
      status: 'status',
      statusRemarks: 'status_remarks',
      statusDate: 'status_date',
      foreClosureStatus: 'foreclosure_status',
      foreClosureRemarks: 'foreclosure_remarks'
    };
    
    // Validate input (validation disabled)
    const validation = validateBorrower({}, true);
    if (!validation.isValid) {
      return sendResponse(res, validationErrorResponse(validation.getErrors()));
    }
    
    // Build dynamic UPDATE query for only provided fields
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    Object.keys(updates).forEach(key => {
      if (fieldMap[key]) {
        fields.push(`${fieldMap[key]} = $${paramCount}`);
        values.push(updates[key]);
        paramCount++;
      }
    });
    
    if (fields.length === 0) {
      return sendResponse(res, errorResponse('No valid fields to update', 'INVALID_REQUEST', null, 400));
    }
    
    values.push(id);
    const query = `UPDATE borrowers SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Borrower', id));
    }
    
    const row = result.rows[0];
    
    // CASCADE LOGIC: Borrower status controls loan status
    // - Borrower → non-active: All active loans → unrecoverable
    // - Borrower → active: All unrecoverable loans (except full_payment) → active
    const newForeClosureStatus = row.foreclosure_status;
    const oldForeClosureStatus = oldRow.foreclosure_status;
    
    // Case 1: Borrower marked as non-active (deceased, missing, defaulted)
    if (newForeClosureStatus && newForeClosureStatus !== 'active' && newForeClosureStatus !== oldForeClosureStatus) {
      // Update all non-closed loans for this borrower to unrecoverable (includes active, overdue, defaulted)
      const cascadeResult = await pool.query(
        `UPDATE loans 
         SET status = 'unrecoverable', 
             foreclosure_type = 'unrecoverable',
             foreclosure_date = CURRENT_DATE,
             foreclosure_remarks = 'Borrower marked as ' || $1::text || ' on ' || TO_CHAR(CURRENT_DATE, 'DD/MM/YYYY')
         WHERE borrower_id = $2 
         AND status NOT IN ('closed', 'unrecoverable')
         RETURNING id, loan_number`,
        [newForeClosureStatus, id]
      );
      
      if (cascadeResult.rows.length > 0) {
        const loanNumbers = cascadeResult.rows.map(r => r.loan_number).join(', ');
        console.log(`CASCADE: ${cascadeResult.rows.length} loan(s) [${loanNumbers}] marked as unrecoverable for borrower ${row.code} (${newForeClosureStatus})`);
        
        // Audit the cascade update
        await logAudit({
          req,
          action: AuditActions.UPDATE,
          entityType: 'LOAN_CASCADE',
          entityId: id,
          entityName: `Borrower ${row.code} loans`,
          oldValues: { loanCount: cascadeResult.rows.length, status: 'active' },
          newValues: { 
            loanCount: cascadeResult.rows.length, 
            status: 'unrecoverable', 
            foreclosureType: 'unrecoverable',
            reason: `Borrower marked as ${newForeClosureStatus}`,
            loans: loanNumbers
          }
        });
      }
    }
    
    // Case 2: Borrower status changed back to active - reactivate unrecoverable loans
    if (newForeClosureStatus === 'active' && oldForeClosureStatus && oldForeClosureStatus !== 'active') {
      // Reactivate loans that were marked unrecoverable (NOT full_payment)
      const reactivateResult = await pool.query(
        `UPDATE loans 
         SET status = 'active', 
             foreclosure_type = NULL,
             foreclosure_date = NULL,
             foreclosure_remarks = COALESCE(foreclosure_remarks, '') || ' | Reactivated on ' || TO_CHAR(CURRENT_DATE, 'DD/MM/YYYY') || ' - borrower status restored'
         WHERE borrower_id = $1 
         AND status = 'unrecoverable'
         AND (foreclosure_type IS NULL OR foreclosure_type = 'unrecoverable')
         RETURNING id, loan_number`,
        [id]
      );
      
      if (reactivateResult.rows.length > 0) {
        const loanNumbers = reactivateResult.rows.map(r => r.loan_number).join(', ');
        console.log(`CASCADE REACTIVATE: ${reactivateResult.rows.length} loan(s) [${loanNumbers}] reactivated for borrower ${row.code}`);
        
        // Audit the reactivation
        await logAudit({
          req,
          action: AuditActions.UPDATE,
          entityType: 'LOAN_CASCADE_REACTIVATE',
          entityId: id,
          entityName: `Borrower ${row.code} loans`,
          oldValues: { loanCount: reactivateResult.rows.length, status: 'unrecoverable' },
          newValues: { 
            loanCount: reactivateResult.rows.length, 
            status: 'active', 
            reason: 'Borrower status restored to active',
            loans: loanNumbers
          }
        });
      }
    }
    
    const borrower = {
      id: row.id.toString(),
      code: row.code,
      fullName: row.full_name,
      displayName: row.display_name,
      fatherName: row.father_name,
      borrowerType: row.borrower_type || 'individual',
      gender: row.gender,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      govtId: row.govt_id,
      pan: row.pan,
      gstNumber: row.gst_number,
      primaryContactName: row.primary_contact_name,
      primaryContactGovtId: row.primary_contact_govt_id,
      primaryContactPan: row.primary_contact_pan,
      address: row.address,
      city: row.city,
      state: row.state,
      pinCode: row.pin_code,
      status: row.status,
      statusRemarks: row.status_remarks,
      statusDate: row.status_date,
      foreClosureStatus: row.foreclosure_status,
      foreClosureRemarks: row.foreclosure_remarks,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };

    // Audit log
    const oldBorrower = {
      id: oldRow.id.toString(),
      code: oldRow.code,
      fullName: oldRow.full_name,
      displayName: oldRow.display_name,
      fatherName: oldRow.father_name,
      borrowerType: oldRow.borrower_type || 'individual',
      gender: oldRow.gender,
      phone: oldRow.phone,
      landline: oldRow.landline,
      email: oldRow.email,
      govtId: oldRow.govt_id,
      pan: oldRow.pan,
      gstNumber: oldRow.gst_number,
      primaryContactName: oldRow.primary_contact_name,
      primaryContactGovtId: oldRow.primary_contact_govt_id,
      primaryContactPan: oldRow.primary_contact_pan,
      address: oldRow.address,
      city: oldRow.city,
      state: oldRow.state,
      pinCode: oldRow.pin_code,
      status: oldRow.status,
      statusRemarks: oldRow.status_remarks,
      statusDate: oldRow.status_date,
      foreClosureStatus: oldRow.foreclosure_status,
      foreClosureRemarks: oldRow.foreclosure_remarks,
    };
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.BORROWER,
      entityId: row.id,
      entityName: `${row.code} - ${row.full_name}`,
      oldValues: oldBorrower,
      newValues: borrower
    });

    return sendResponse(res, successResponse(borrower, 'Borrower updated successfully'));
  } catch (error) {
    console.error('Error updating borrower:', error);
    return sendResponse(res, errorResponse('Failed to update borrower', 'DATABASE_ERROR', error.message));
  }
});

// Delete borrower
router.delete('/borrowers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if borrower exists and get data for audit
    const existsResult = await pool.query('SELECT * FROM borrowers WHERE id = $1', [id]);
    if (existsResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Borrower', id));
    }
    const oldRow = existsResult.rows[0];
    
    // Check for active loans
    const loansResult = await pool.query(
      "SELECT COUNT(*) as count FROM loans WHERE borrower_id = $1 AND status NOT IN ('closed', 'foreclosed')",
      [id]
    );
    
    if (parseInt(loansResult.rows[0].count) > 0) {
      return sendResponse(res, errorResponse(
        `Cannot delete borrower. They have ${loansResult.rows[0].count} active loan(s). Please close all loans before deleting.`,
        'ACTIVE_LOANS_EXIST',
        { activeLoanCount: parseInt(loansResult.rows[0].count) },
        400
      ));
    }
    
    await pool.query('DELETE FROM borrowers WHERE id = $1', [id]);
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.DELETE,
      entityType: EntityTypes.BORROWER,
      entityId: parseInt(id),
      entityName: `${oldRow.code} - ${oldRow.full_name}`,
      oldValues: {
        id: oldRow.id,
        code: oldRow.code,
        fullName: oldRow.full_name,
        phone: oldRow.phone,
        status: oldRow.status
      }
    });
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting borrower:', error);
    return sendResponse(res, errorResponse('Failed to delete borrower', 'DATABASE_ERROR', error.message));
  }
});

// ============ LOAN TYPES ============

// Get all loan types
router.get('/loan-types', async (req, res) => {
  try {
    // Exclude soft-deleted loan types
    const result = await pool.query('SELECT * FROM loan_types WHERE is_deleted = false ORDER BY created_at DESC');
    const loanTypes = result.rows.map(row => ({
      id: row.id.toString(),
      code: row.code,
      name: row.name,
      description: row.description,
      borrowerType: row.borrower_type || 'individual',
      interestRate: parseFloat(row.interest_rate),
      minAmount: parseFloat(row.min_amount),
      maxAmount: parseFloat(row.max_amount),
      minTenure: row.min_tenure,
      maxTenure: row.max_tenure,
      repaymentFrequency: row.repayment_frequency,
      processingFee: parseFloat(row.processing_fee),
      latePaymentPenalty: parseFloat(row.late_payment_penalty || 0),
      isActive: row.is_active,
      createdAt: row.created_at,
      createdBy: row.created_by,
    }));
    return sendResponse(res, successResponse(loanTypes, 'Loan types retrieved successfully'));
  } catch (error) {
    console.error('Error fetching loan types:', error);
    return sendResponse(res, errorResponse('Failed to fetch loan types', 'DATABASE_ERROR', error.message));
  }
});

// Add loan type
router.post('/loan-types', async (req, res) => {
  try {
    const { name, description, borrowerType, interestRate, minAmount, maxAmount, minTenure, maxTenure, repaymentFrequency, processingFee, latePaymentPenalty, isActive } = req.body;
    
    // Convert to snake_case for validation - only include defined values
    const validationData = {
      name,
      interest_rate: interestRate,
      min_amount: minAmount,
      max_amount: maxAmount,
      min_tenure: minTenure,
      max_tenure: maxTenure,
      repayment_frequency: repaymentFrequency,
      processing_fee: processingFee
    };
    
    // Add optional fields only if provided
    if (description) validationData.description = description;
    
    // Validate input
    const validation = validateLoanType(validationData, false);
    if (!validation.isValid) {
      return sendResponse(res, validationErrorResponse(validation.getErrors()));
    }
    
    // Check for existing name (excluding soft-deleted)
    const existingName = await pool.query('SELECT id FROM loan_types WHERE name = $1 AND is_deleted = false', [name]);
    if (existingName.rows.length > 0) {
      return sendResponse(res, conflictResponse('name', name, 'A loan type with this name already exists'));
    }
    
    // Generate unique Loan Type ID (code) using MAX id (max 1000 types)
    const codeResult = await pool.query('SELECT COALESCE(MAX(id), 0) + 1 as next_id FROM loan_types');
    const nextId = codeResult.rows[0].next_id;
    if (nextId > 1000) {
      return sendResponse(res, errorResponse('Maximum loan type limit (1000) reached', 'LIMIT_EXCEEDED'));
    }
    const code = `LT${String(nextId).padStart(4, '0')}`; // This is the Loan Type ID (format: LT0001)
    
    // Get created_by from request headers
    const createdBy = req.headers['x-user-id'] || '1';
    
    const result = await pool.query(
      `INSERT INTO loan_types (code, name, description, borrower_type, interest_rate, min_amount, max_amount, min_tenure, max_tenure, repayment_frequency, processing_fee, late_payment_penalty, is_active, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [code, name, description, borrowerType || 'individual', interestRate, minAmount, maxAmount, minTenure, maxTenure, repaymentFrequency, processingFee, latePaymentPenalty || 0, isActive !== false, createdBy]
    );
    
    const row = result.rows[0];
    const loanType = {
      id: row.id.toString(),
      code: row.code,
      name: row.name,
      description: row.description,
      borrowerType: row.borrower_type || 'individual',
      interestRate: parseFloat(row.interest_rate),
      minAmount: parseFloat(row.min_amount),
      maxAmount: parseFloat(row.max_amount),
      minTenure: row.min_tenure,
      maxTenure: row.max_tenure,
      repaymentFrequency: row.repayment_frequency,
      processingFee: parseFloat(row.processing_fee),
      latePaymentPenalty: parseFloat(row.late_payment_penalty || 0),
      isActive: row.is_active,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.CREATE,
      entityType: EntityTypes.LOAN_TYPE,
      entityId: row.id,
      entityName: `${row.code} - ${row.name}`,
      newValues: loanType
    });
    
    return sendResponse(res, { ...successResponse(loanType, 'Loan type created successfully'), statusCode: 201 });
  } catch (error) {
    console.error('Error adding loan type:', error);
    return sendResponse(res, errorResponse('Failed to add loan type', 'DATABASE_ERROR', error.message));
  }
});

// Update loan type
router.put('/loan-types/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Fetch old values for audit (check is_deleted)
    const oldResult = await pool.query('SELECT * FROM loan_types WHERE id = $1 AND is_deleted = false', [id]);
    if (oldResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Loan type', id));
    }
    const oldRow = oldResult.rows[0];
    
    const fieldMap = {
      name: 'name',
      description: 'description',
      borrowerType: 'borrower_type',
      interestRate: 'interest_rate',
      minAmount: 'min_amount',
      maxAmount: 'max_amount',
      minTenure: 'min_tenure',
      maxTenure: 'max_tenure',
      repaymentFrequency: 'repayment_frequency',
      processingFee: 'processing_fee',
      latePaymentPenalty: 'late_payment_penalty',
      isActive: 'is_active'
    };
    
    // Validate input (validation disabled)
    const validation = validateLoanType({}, true);
    if (!validation.isValid) {
      return sendResponse(res, validationErrorResponse(validation.getErrors()));
    }
    
    // Build dynamic update query
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    Object.keys(updates).forEach(key => {
      // Don't allow updating code (Loan Type ID)
      if (key === 'code') return;
      if (fieldMap[key]) {
        fields.push(`${fieldMap[key]} = $${paramCount}`);
        values.push(updates[key]);
        paramCount++;
      }
    });
    
    if (fields.length === 0) {
      return sendResponse(res, errorResponse('No valid fields to update', 'INVALID_REQUEST', null, 400));
    }
    
    values.push(id);
    const query = `UPDATE loan_types SET ${fields.join(', ')} WHERE id = $${paramCount} AND is_deleted = false RETURNING *`;
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Loan type', id));
    }
    
    const row = result.rows[0];
    const loanType = {
      id: row.id.toString(),
      code: row.code,
      name: row.name,
      description: row.description,
      borrowerType: row.borrower_type || 'individual',
      interestRate: parseFloat(row.interest_rate),
      minAmount: parseFloat(row.min_amount),
      maxAmount: parseFloat(row.max_amount),
      minTenure: row.min_tenure,
      maxTenure: row.max_tenure,
      repaymentFrequency: row.repayment_frequency,
      processingFee: parseFloat(row.processing_fee),
      latePaymentPenalty: parseFloat(row.late_payment_penalty || 0),
      isActive: row.is_active,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };
    
    // Audit log
    const oldLoanType = {
      id: oldRow.id.toString(),
      code: oldRow.code,
      name: oldRow.name,
      description: oldRow.description,
      borrowerType: oldRow.borrower_type || 'individual',
      interestRate: parseFloat(oldRow.interest_rate),
      minAmount: parseFloat(oldRow.min_amount),
      maxAmount: parseFloat(oldRow.max_amount),
      minTenure: oldRow.min_tenure,
      maxTenure: oldRow.max_tenure,
      repaymentFrequency: oldRow.repayment_frequency,
      processingFee: parseFloat(oldRow.processing_fee),
      latePaymentPenalty: parseFloat(oldRow.late_payment_penalty || 0),
      isActive: oldRow.is_active,
    };
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.LOAN_TYPE,
      entityId: row.id,
      entityName: `${row.code} - ${row.name}`,
      oldValues: oldLoanType,
      newValues: loanType
    });
    
    return sendResponse(res, successResponse(loanType, 'Loan type updated successfully'));
  } catch (error) {
    console.error('Error updating loan type:', error);
    return sendResponse(res, errorResponse('Failed to update loan type', 'DATABASE_ERROR', error.message));
  }
});

// Delete loan type (soft delete only - preserves audit trail)
router.delete('/loan-types/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if loan type exists and is not already deleted
    const existsResult = await pool.query('SELECT * FROM loan_types WHERE id = $1 AND is_deleted = false', [id]);
    if (existsResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Loan type', id));
    }
    const oldRow = existsResult.rows[0];
    
    // Check for active loans using this type (soft-deleted loan types with active loans cannot be deleted)
    const loansResult = await pool.query('SELECT COUNT(*) as count FROM loans WHERE loan_type_id = $1 AND status = $2', [id, 'active']);
    if (parseInt(loansResult.rows[0].count) > 0) {
      return sendResponse(res, errorResponse(
        `Cannot delete loan type. ${loansResult.rows[0].count} active loan(s) are using this type. Please close or transfer these loans first.`,
        'ACTIVE_LOANS_EXIST',
        { loanCount: parseInt(loansResult.rows[0].count) },
        400
      ));
    }
    
    // Soft delete: set is_deleted = true and deleted_at timestamp
    await pool.query(
      'UPDATE loan_types SET is_deleted = true, deleted_at = NOW() WHERE id = $1',
      [id]
    );
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.DELETE,
      entityType: EntityTypes.LOAN_TYPE,
      entityId: parseInt(id),
      entityName: `${oldRow.code} - ${oldRow.name}`,
      oldValues: {
        id: oldRow.id,
        code: oldRow.code,
        name: oldRow.name,
        description: oldRow.description,
        borrowerType: oldRow.borrower_type,
        interestRate: parseFloat(oldRow.interest_rate),
        minAmount: parseFloat(oldRow.min_amount),
        maxAmount: parseFloat(oldRow.max_amount),
        minTenure: oldRow.min_tenure,
        maxTenure: oldRow.max_tenure,
        isActive: oldRow.is_active
      }
    });
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting loan type:', error);
    return sendResponse(res, errorResponse('Failed to delete loan type', 'DATABASE_ERROR', error.message));
  }
});

// ============ STAFF ============

// Get all staff
router.get('/staff', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM staff ORDER BY created_at DESC');
    const staff = result.rows.map(row => ({
      id: row.id.toString(),
      employeeCode: row.employee_code,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      city: row.city,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
    }));
    return sendResponse(res, successResponse(staff, 'Staff retrieved successfully'));
  } catch (error) {
    console.error('Error fetching staff:', error);
    return sendResponse(res, errorResponse('Failed to fetch staff', 'DATABASE_ERROR', error.message));
  }
});

// Add staff
router.post('/staff', async (req, res) => {
  try {
    const { fullName, role, phone, landline, email, city, address, joiningDate, status, password } = req.body;
    
    // Basic validation for required fields
    if (!fullName || !role || !phone || !joiningDate) {
      return sendResponse(res, validationErrorResponse([
        { field: 'fullName', message: 'Full name is required' },
        { field: 'role', message: 'Role is required' },
        { field: 'phone', message: 'Phone is required' },
        { field: 'joiningDate', message: 'Joining date is required' }
      ].filter(e => !req.body[e.field.replace(/([A-Z])/g, '_$1').toLowerCase()])));
    }
    
    // Password is required for new staff/admin users
    if (!password || password.length < 6) {
      return sendResponse(res, validationErrorResponse([{ field: 'password', message: 'Password must be at least 6 characters' }]));
    }
    
    // Generate employee_code using MAX id to avoid duplicates
    const codeResult = await pool.query('SELECT COALESCE(MAX(id), 0) + 1 as next_id FROM staff');
    const employeeCode = `EMP${String(codeResult.rows[0].next_id).padStart(3, '0')}`;
    
    // Generate username from fullName (lowercase, no spaces)
    let generatedUsername = fullName.toLowerCase().replace(/\s+/g, '');
    
    // Check for duplicate username and make unique if needed
    const existingUsername = await pool.query('SELECT id FROM staff WHERE username = $1', [generatedUsername]);
    if (existingUsername.rows.length > 0) {
      // Append a number to make it unique
      generatedUsername = `${generatedUsername}${codeResult.rows[0].next_id}`;
    }
    
    const result = await pool.query(
      `INSERT INTO staff (employee_code, full_name, role, phone, landline, email, city, address, joining_date, status, username, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [employeeCode, fullName, role, phone, landline, email, city, address, joiningDate, status || 'active', generatedUsername, password]
    );
    
    const row = result.rows[0];
    const staffMember = {
      id: row.id.toString(),
      employeeCode: row.employee_code,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      city: row.city,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
      username: row.username,
    };
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.CREATE,
      entityType: EntityTypes.STAFF,
      entityId: row.id,
      entityName: `${row.employee_code} - ${row.full_name}`,
      newValues: staffMember
    });
    
    return sendResponse(res, { ...successResponse(staffMember, 'Staff member created successfully'), statusCode: 201 });
  } catch (error) {
    console.error('Error adding staff:', error);
    return sendResponse(res, errorResponse('Failed to add staff', 'DATABASE_ERROR', error.message));
  }
});

// Update staff
router.put('/staff/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Fetch old values for audit
    const oldResult = await pool.query('SELECT * FROM staff WHERE id = $1', [id]);
    if (oldResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Staff', id));
    }
    const oldRow = oldResult.rows[0];
    
    const fieldMap = {
      fullName: 'full_name',
      role: 'role',
      phone: 'phone',
      landline: 'landline',
      email: 'email',
      city: 'city',
      address: 'address',
      joiningDate: 'joining_date',
      status: 'status'
    };
    
    // Build dynamic update query
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    Object.keys(updates).forEach(key => {
      if (fieldMap[key]) {
        fields.push(`${fieldMap[key]} = $${paramCount}`);
        values.push(updates[key]);
        paramCount++;
      }
    });
    
    if (fields.length === 0) {
      return sendResponse(res, errorResponse('No valid fields to update', 'INVALID_REQUEST', null, 400));
    }
    
    values.push(id);
    const query = `UPDATE staff SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Staff', id));
    }
    
    const row = result.rows[0];
    const staffMember = {
      id: row.id.toString(),
      employeeCode: row.employee_code,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone,
      landline: row.landline,
      email: row.email,
      city: row.city,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
    };
    
    // Audit log
    const oldStaff = {
      id: oldRow.id.toString(),
      employeeCode: oldRow.employee_code,
      fullName: oldRow.full_name,
      role: oldRow.role,
      phone: oldRow.phone,
      landline: oldRow.landline,
      email: oldRow.email,
      city: oldRow.city,
      address: oldRow.address,
      joiningDate: oldRow.joining_date,
      status: oldRow.status,
    };
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.STAFF,
      entityId: row.id,
      entityName: `${row.employee_code} - ${row.full_name}`,
      oldValues: oldStaff,
      newValues: staffMember
    });
    
    return sendResponse(res, successResponse(staffMember, 'Staff member updated successfully'));
  } catch (error) {
    console.error('Error updating staff:', error);
    return sendResponse(res, errorResponse('Failed to update staff', 'DATABASE_ERROR', error.message));
  }
});

// Delete staff
router.delete('/staff/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if staff exists and get data for audit
    const existsResult = await pool.query('SELECT * FROM staff WHERE id = $1', [id]);
    if (existsResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Staff', id));
    }
    const oldRow = existsResult.rows[0];
    
    await pool.query('DELETE FROM staff WHERE id = $1', [id]);
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.DELETE,
      entityType: EntityTypes.STAFF,
      entityId: parseInt(id),
      entityName: `${oldRow.employee_code} - ${oldRow.full_name}`,
      oldValues: {
        id: oldRow.id,
        employeeCode: oldRow.employee_code,
        fullName: oldRow.full_name,
        role: oldRow.role,
        status: oldRow.status
      }
    });
    
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting staff:', error);
    return sendResponse(res, errorResponse('Failed to delete staff', 'DATABASE_ERROR', error.message));
  }
});

// Reset staff password (Admin only)
router.put('/staff/:id/reset-password', async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    
    if (!newPassword || newPassword.length < 6) {
      return sendResponse(res, validationErrorResponse([{ field: 'newPassword', message: 'New password must be at least 6 characters' }]));
    }
    
    // Check if staff exists
    const existsResult = await pool.query('SELECT * FROM staff WHERE id = $1', [id]);
    if (existsResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Staff', id));
    }
    const staffRow = existsResult.rows[0];
    
    // Update password
    await pool.query('UPDATE staff SET password_hash = $1 WHERE id = $2', [newPassword, id]);
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.STAFF,
      entityId: staffRow.id,
      entityName: `${staffRow.employee_code} - ${staffRow.full_name}`,
      notes: 'Password reset by administrator',
      changes: { password: { old: '******', new: '******' } }
    });
    
    return sendResponse(res, successResponse(null, 'Password reset successfully'));
  } catch (error) {
    console.error('Error resetting password:', error);
    return sendResponse(res, errorResponse('Failed to reset password', 'DATABASE_ERROR', error.message));
  }
});

// ============ REPAYMENT METHODS ============

// Get all repayment methods
router.get('/repayment-methods', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM repayment_methods ORDER BY created_at DESC');
    const methods = result.rows.map(row => ({
      id: row.id.toString(),
      code: row.code,
      name: row.name,
      type: row.type,
      receivingBank: row.receiving_bank,
      accountNumber: row.account_number,
      ifscCode: row.ifsc_code,
      branchLocation: row.branch_location,
      expectedRealizationDays: row.expected_realization_days,
      isActive: row.is_active,
      createdAt: row.created_at,
      createdBy: row.created_by,
    }));
    return sendResponse(res, successResponse(methods, 'Repayment methods retrieved successfully'));
  } catch (error) {
    console.error('Error fetching repayment methods:', error);
    return sendResponse(res, errorResponse('Failed to fetch repayment methods', 'DATABASE_ERROR', error.message));
  }
});

// Add repayment method
router.post('/repayment-methods', async (req, res) => {
  try {
    const { name, type, receivingBank, accountNumber, ifscCode, branchLocation, expectedRealizationDays, isActive } = req.body;
    
    // Basic validation for required fields
    if (!name || !type) {
      return sendResponse(res, validationErrorResponse([
        ...(!name ? [{ field: 'name', message: 'Name is required' }] : []),
        ...(!type ? [{ field: 'type', message: 'Type is required' }] : [])
      ]));
    }
    
    // Generate unique Method ID (code) using MAX id (max 10000 methods)
    const codeResult = await pool.query('SELECT COALESCE(MAX(id), 0) + 1 as next_id FROM repayment_methods');
    const nextId = codeResult.rows[0].next_id;
    if (nextId > 10000) {
      return sendResponse(res, errorResponse('Maximum repayment method limit (10000) reached', 'LIMIT_EXCEEDED'));
    }
    const code = `RM${String(nextId).padStart(4, '0')}`; // This is the Method ID (format: RM0001)
    
    const result = await pool.query(
      `INSERT INTO repayment_methods (code, name, type, receiving_bank, account_number, ifsc_code, branch_location, expected_realization_days, is_active, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [code, name, type, receivingBank, accountNumber, ifscCode, branchLocation, expectedRealizationDays || 0, isActive !== false, '1']
    );
    
    const row = result.rows[0];
    const method = {
      id: row.id.toString(),
      code: row.code,
      name: row.name,
      type: row.type,
      receivingBank: row.receiving_bank,
      accountNumber: row.account_number,
      ifscCode: row.ifsc_code,
      branchLocation: row.branch_location,
      expectedRealizationDays: row.expected_realization_days,
      isActive: row.is_active,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.CREATE,
      entityType: EntityTypes.REPAYMENT_METHOD,
      entityId: row.id,
      entityName: `${row.code} - ${row.name}`,
      newValues: method
    });
    
    return sendResponse(res, { ...successResponse(method, 'Repayment method created successfully'), statusCode: 201 });
  } catch (error) {
    console.error('Error adding repayment method:', error);
    return sendResponse(res, errorResponse('Failed to add repayment method', 'DATABASE_ERROR', error.message));
  }
});

// Update repayment method
router.put('/repayment-methods/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Fetch old values for audit
    const oldResult = await pool.query('SELECT * FROM repayment_methods WHERE id = $1', [id]);
    if (oldResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Repayment method', id));
    }
    const oldRow = oldResult.rows[0];
    
    const fieldMap = {
      name: 'name',
      type: 'type',
      receivingBank: 'receiving_bank',
      accountNumber: 'account_number',
      ifscCode: 'ifsc_code',
      branchLocation: 'branch_location',
      expectedRealizationDays: 'expected_realization_days',
      isActive: 'is_active'
    };
    
    // Build dynamic update query
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    Object.keys(updates).forEach(key => {
      if (fieldMap[key]) {
        fields.push(`${fieldMap[key]} = $${paramCount}`);
        values.push(updates[key]);
        paramCount++;
      }
    });
    
    if (fields.length === 0) {
      return sendResponse(res, errorResponse('No valid fields to update', 'INVALID_REQUEST', null, 400));
    }
    
    values.push(id);
    
    const result = await pool.query(
      `UPDATE repayment_methods SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    
    if (result.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Repayment method', id));
    }
    
    const row = result.rows[0];
    const method = {
      id: row.id.toString(),
      code: row.code,
      name: row.name,
      type: row.type,
      receivingBank: row.receiving_bank,
      accountNumber: row.account_number,
      ifscCode: row.ifsc_code,
      branchLocation: row.branch_location,
      expectedRealizationDays: row.expected_realization_days,
      isActive: row.is_active,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };
    
    // Audit log
    const oldMethod = {
      id: oldRow.id.toString(),
      code: oldRow.code,
      name: oldRow.name,
      type: oldRow.type,
      receivingBank: oldRow.receiving_bank,
      accountNumber: oldRow.account_number,
      ifscCode: oldRow.ifsc_code,
      branchLocation: oldRow.branch_location,
      expectedRealizationDays: oldRow.expected_realization_days,
      isActive: oldRow.is_active,
    };
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.REPAYMENT_METHOD,
      entityId: row.id,
      entityName: `${row.code} - ${row.name}`,
      oldValues: oldMethod,
      newValues: method
    });
    
    return sendResponse(res, successResponse(method, 'Repayment method updated successfully'));
  } catch (error) {
    console.error('Error updating repayment method:', error);
    return sendResponse(res, errorResponse('Failed to update repayment method', 'DATABASE_ERROR', error.message));
  }
});

// Delete repayment method - DISABLED: Use PUT with isActive: false instead
// Repayment methods cannot be deleted, only deactivated to preserve audit history
router.delete('/repayment-methods/:id', async (req, res) => {
  // Return error explaining that deletion is not allowed
  return sendResponse(res, errorResponse(
    'Repayment methods cannot be deleted. Use the disable option instead to mark as inactive.',
    'DELETE_NOT_ALLOWED',
    'To deactivate a repayment method, use PUT /repayment-methods/:id with { isActive: false }',
    403
  ));
});

// ============ LOANS ============

// Get all loans
router.get('/loans', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM loans ORDER BY created_at DESC');
    const loans = result.rows.map(row => ({
      id: row.id.toString(),
      loanNumber: row.loan_number,
      borrowerId: row.borrower_id.toString(),
      borrowerName: row.borrower_name,
      loanTypeId: row.loan_type_id.toString(),
      loanTypeCode: row.loan_type_code,
      loanTypeName: row.loan_type_name,
      principalAmount: parseFloat(row.principal_amount),
      interestRate: parseFloat(row.interest_rate),
      tenure: row.tenure,
      repaymentFrequency: row.repayment_frequency,
      emiAmount: parseFloat(row.emi_amount),
      totalInterest: parseFloat(row.total_interest),
      totalAmount: parseFloat(row.total_amount),
      processingFee: parseFloat(row.processing_fee),
      netDisbursed: parseFloat(row.net_disbursed),
      disbursementDate: row.disbursement_date,
      startDate: row.start_date,
      endDate: row.end_date,
      status: row.status,
      totalPaid: parseFloat(row.total_paid),
      remainingBalance: parseFloat(row.remaining_balance),
      foreclosureType: row.foreclosure_type,
      foreclosureDate: row.foreclosure_date,
      foreclosureRemarks: row.foreclosure_remarks,
      createdBy: row.created_by,
      createdAt: row.created_at,
    }));
    return sendResponse(res, successResponse(loans, 'Loans retrieved successfully'));
  } catch (error) {
    console.error('Error fetching loans:', error);
    return sendResponse(res, errorResponse('Failed to fetch loans', 'DATABASE_ERROR', error.message));
  }
});

// Add loan
router.post('/loans', async (req, res) => {
  try {
    const { borrowerId, borrowerName, loanTypeId, loanTypeName, principalAmount, interestRate, tenure, repaymentFrequency, 
            emiAmount, totalInterest, totalAmount, processingFee, netDisbursed, disbursementDate, startDate, endDate, 
            status, createdBy } = req.body;
    
    // Convert to snake_case for validation
    const validationData = {
      borrower_id: borrowerId,
      loan_type_id: loanTypeId,
      principal_amount: principalAmount,
      tenure_months: tenure,
      disbursement_date: disbursementDate,
      status
    };
    
    // Validate input
    const validation = validateLoan(validationData, false);
    if (!validation.isValid) {
      return sendResponse(res, validationErrorResponse(validation.getErrors()));
    }
    
    // Fetch the loan type code for audit trail
    const loanTypeResult = await pool.query(
      'SELECT code FROM loan_types WHERE id = $1 AND is_deleted = false',
      [loanTypeId]
    );
    
    if (loanTypeResult.rows.length === 0) {
      return sendResponse(res, errorResponse('Loan type not found or has been deleted', 'VALIDATION_ERROR'));
    }
    
    const loanTypeCode = loanTypeResult.rows[0].code;
    
    // Trigger will auto-generate loan_number
    const result = await pool.query(
      `INSERT INTO loans (borrower_id, borrower_name, loan_type_id, loan_type_code, loan_type_name, principal_amount, 
                          interest_rate, tenure, repayment_frequency, emi_amount, total_interest, total_amount, 
                          processing_fee, net_disbursed, disbursement_date, start_date, end_date, status, 
                          total_paid, remaining_balance, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
       RETURNING *`,
      [borrowerId, borrowerName, loanTypeId, loanTypeCode, loanTypeName, principalAmount, interestRate, tenure, 
       repaymentFrequency, emiAmount, totalInterest, totalAmount, processingFee, netDisbursed, disbursementDate, 
       startDate, endDate, status || 'active', 0, totalAmount, createdBy || '1']
    );
    
    const row = result.rows[0];
    const loan = {
      id: row.id.toString(),
      loanNumber: row.loan_number,
      borrowerId: row.borrower_id.toString(),
      borrowerName: row.borrower_name,
      loanTypeId: row.loan_type_id.toString(),
      loanTypeCode: row.loan_type_code,
      loanTypeName: row.loan_type_name,
      principalAmount: parseFloat(row.principal_amount),
      interestRate: parseFloat(row.interest_rate),
      tenure: row.tenure,
      repaymentFrequency: row.repayment_frequency,
      emiAmount: parseFloat(row.emi_amount),
      totalInterest: parseFloat(row.total_interest),
      totalAmount: parseFloat(row.total_amount),
      processingFee: parseFloat(row.processing_fee),
      netDisbursed: parseFloat(row.net_disbursed),
      disbursementDate: row.disbursement_date,
      startDate: row.start_date,
      endDate: row.end_date,
      status: row.status,
      totalPaid: parseFloat(row.total_paid),
      remainingBalance: parseFloat(row.remaining_balance),
      createdBy: row.created_by,
      createdAt: row.created_at,
    };
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.CREATE,
      entityType: EntityTypes.LOAN,
      entityId: row.id,
      entityName: `${row.loan_number} - ${row.borrower_name}`,
      newValues: loan
    });
    
    return sendResponse(res, { ...successResponse(loan, 'Loan created successfully'), statusCode: 201 });
  } catch (error) {
    console.error('Error adding loan:', error);
    return sendResponse(res, errorResponse('Failed to add loan', 'DATABASE_ERROR', error.message));
  }
});

// Update loan
router.put('/loans/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Fetch old values for audit
    const oldResult = await pool.query('SELECT * FROM loans WHERE id = $1', [id]);
    if (oldResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Loan', id));
    }
    const oldRow = oldResult.rows[0];
    
    // Convert to snake_case for validation - only include provided fields
    const validationData = {};
    if (updates.status) validationData.status = updates.status;
    if (updates.foreclosureType) validationData.foreclosure_type = updates.foreclosureType;
    if (updates.foreclosureDate) validationData.foreclosure_date = updates.foreclosureDate;
    if (updates.foreclosureRemarks) validationData.foreclosure_remarks = updates.foreclosureRemarks;
    
    // Validate input
    const validation = validateLoan(validationData, true);
    if (!validation.isValid) {
      return sendResponse(res, validationErrorResponse(validation.getErrors()));
    }
    
    // Build dynamic update query
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    const fieldMap = {
      status: 'status',
      totalPaid: 'total_paid',
      remainingBalance: 'remaining_balance',
      foreclosureType: 'foreclosure_type',
      foreclosureDate: 'foreclosure_date',
      foreclosureRemarks: 'foreclosure_remarks',
    };
    
    Object.keys(updates).forEach(key => {
      if (fieldMap[key]) {
        fields.push(`${fieldMap[key]} = $${paramCount}`);
        values.push(updates[key]);
        paramCount++;
      }
    });
    
    if (fields.length === 0) {
      return sendResponse(res, errorResponse('No valid fields to update', 'INVALID_REQUEST', null, 400));
    }
    
    values.push(id);
    const query = `UPDATE loans SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return sendResponse(res, notFoundResponse('Loan', id));
    }
    
    const row = result.rows[0];
    const loan = {
      id: row.id.toString(),
      loanNumber: row.loan_number,
      borrowerId: row.borrower_id.toString(),
      borrowerName: row.borrower_name,
      loanTypeId: row.loan_type_id.toString(),
      loanTypeName: row.loan_type_name,
      principalAmount: parseFloat(row.principal_amount),
      interestRate: parseFloat(row.interest_rate),
      tenure: row.tenure,
      repaymentFrequency: row.repayment_frequency,
      emiAmount: parseFloat(row.emi_amount),
      totalInterest: parseFloat(row.total_interest),
      totalAmount: parseFloat(row.total_amount),
      processingFee: parseFloat(row.processing_fee),
      netDisbursed: parseFloat(row.net_disbursed),
      disbursementDate: row.disbursement_date,
      startDate: row.start_date,
      endDate: row.end_date,
      status: row.status,
      totalPaid: parseFloat(row.total_paid),
      remainingBalance: parseFloat(row.remaining_balance),
      foreclosureType: row.foreclosure_type,
      foreclosureDate: row.foreclosure_date,
      foreclosureRemarks: row.foreclosure_remarks,
      createdBy: row.created_by,
      createdAt: row.created_at,
    };
    
    // Audit log
    const oldLoan = {
      id: oldRow.id.toString(),
      loanNumber: oldRow.loan_number,
      borrowerName: oldRow.borrower_name,
      status: oldRow.status,
      totalPaid: parseFloat(oldRow.total_paid),
      remainingBalance: parseFloat(oldRow.remaining_balance),
      foreclosureType: oldRow.foreclosure_type,
      foreclosureDate: oldRow.foreclosure_date,
      foreclosureRemarks: oldRow.foreclosure_remarks,
    };
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.LOAN,
      entityId: row.id,
      entityName: `${row.loan_number} - ${row.borrower_name}`,
      oldValues: oldLoan,
      newValues: {
        id: loan.id,
        loanNumber: loan.loanNumber,
        borrowerName: loan.borrowerName,
        status: loan.status,
        totalPaid: loan.totalPaid,
        remainingBalance: loan.remainingBalance,
        foreclosureType: loan.foreclosureType,
        foreclosureDate: loan.foreclosureDate,
        foreclosureRemarks: loan.foreclosureRemarks,
      }
    });
    
    return sendResponse(res, successResponse(loan, 'Loan updated successfully'));
  } catch (error) {
    console.error('Error updating loan:', error);
    return sendResponse(res, errorResponse('Failed to update loan', 'DATABASE_ERROR', error.message));
  }
});

// ============ COLLECTIONS ============

// Get all collections
router.get('/collections', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM collections ORDER BY created_at DESC');
    const collections = result.rows.map(row => ({
      id: row.id.toString(),
      collectionNumber: row.collection_number,
      loanId: row.loan_id.toString(),
      loanNumber: row.loan_number,
      borrowerId: row.borrower_id.toString(),
      borrowerName: row.borrower_name,
      borrowerPhone: row.borrower_phone,
      collectionDate: row.collection_date,
      payDate: row.pay_date,
      installmentNumber: row.installment_number,
      expectedAmount: parseFloat(row.expected_amount),
      collectedAmount: parseFloat(row.collected_amount),
      balanceAmount: parseFloat(row.balance_amount),
      paymentMode: row.payment_mode,
      repaymentMethodId: row.repayment_method_id ? row.repayment_method_id.toString() : null,
      transactionId: row.transaction_id,
      realizationDate: row.realization_date,
      remarks: row.remarks,
      createdAt: row.created_at,
    }));
    return sendResponse(res, successResponse(collections, 'Collections retrieved successfully'));
  } catch (error) {
    console.error('Error fetching collections:', error);
    return sendResponse(res, errorResponse('Failed to fetch collections', 'DATABASE_ERROR', error.message));
  }
});

// Add collection
router.post('/collections', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const { loanId, loanNumber, borrowerId, borrowerName, borrowerPhone, collectionDate, payDate, 
            installmentNumber, expectedAmount, collectedAmount, balanceAmount, paymentMode, repaymentMethodId,
            transactionId, realizationDate, remarks } = req.body;
    
    // Convert to snake_case for validation
    const validationData = {
      loan_id: loanId,
      collection_date: collectionDate,
      collected_amount: collectedAmount,
      payment_mode: paymentMode
    };
    
    // Validate input
    const validation = validateCollection(validationData);
    if (!validation.isValid) {
      await client.query('ROLLBACK');
      return sendResponse(res, validationErrorResponse(validation.getErrors()));
    }
    
    // Trigger will auto-generate collection_number
    const collectionResult = await client.query(
      `INSERT INTO collections (loan_id, loan_number, borrower_id, borrower_name, borrower_phone,
                                collection_date, pay_date, installment_number, expected_amount, collected_amount, 
                                balance_amount, payment_mode, repayment_method_id, transaction_id, realization_date, remarks)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
       RETURNING *`,
      [loanId, loanNumber, borrowerId, borrowerName, borrowerPhone, collectionDate, payDate, 
       installmentNumber, expectedAmount, collectedAmount, balanceAmount || 0, paymentMode, repaymentMethodId,
       transactionId, realizationDate, remarks]
    );
    
    // Update loan (trigger should handle this, but keeping for consistency)
    const loanResult = await client.query('SELECT * FROM loans WHERE id = $1', [loanId]);
    if (loanResult.rows.length > 0) {
      const loan = loanResult.rows[0];
      const newTotalPaid = parseFloat(loan.total_paid) + collectedAmount;
      const newRemaining = parseFloat(loan.total_amount) - newTotalPaid;
      const newStatus = newRemaining <= 0 ? 'closed' : loan.status;
      
      await client.query(
        'UPDATE loans SET total_paid = $1, remaining_balance = $2, status = $3 WHERE id = $4',
        [newTotalPaid, Math.max(0, newRemaining), newStatus, loanId]
      );
    }
    
    await client.query('COMMIT');
    
    const row = collectionResult.rows[0];
    const collection = {
      id: row.id.toString(),
      collectionNumber: row.collection_number,
      loanId: row.loan_id.toString(),
      loanNumber: row.loan_number,
      borrowerId: row.borrower_id.toString(),
      borrowerName: row.borrower_name,
      borrowerPhone: row.borrower_phone,
      collectionDate: row.collection_date,
      payDate: row.pay_date,
      installmentNumber: row.installment_number,
      expectedAmount: parseFloat(row.expected_amount),
      collectedAmount: parseFloat(row.collected_amount),
      balanceAmount: parseFloat(row.balance_amount),
      paymentMode: row.payment_mode,
      repaymentMethodId: row.repayment_method_id ? row.repayment_method_id.toString() : null,
      transactionId: row.transaction_id,
      realizationDate: row.realization_date,
      remarks: row.remarks,
      createdAt: row.created_at,
    };
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.CREATE,
      entityType: EntityTypes.COLLECTION,
      entityId: row.id,
      entityName: `${row.collection_number} - ${row.borrower_name}`,
      newValues: collection
    });
    
    return sendResponse(res, { ...successResponse(collection, 'Collection recorded successfully'), statusCode: 201 });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error adding collection:', error);
    return sendResponse(res, errorResponse('Failed to add collection', 'DATABASE_ERROR', error.message));
  } finally {
    client.release();
  }
});

// Update collection
router.put('/collections/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const { id } = req.params;
    const { collectedAmount, collectionDate, paymentMode, repaymentMethodId, transactionId, realizationDate, remarks } = req.body;
    
    // Get original collection for audit
    const originalResult = await client.query('SELECT * FROM collections WHERE id = $1', [id]);
    if (originalResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return sendResponse(res, { ...errorResponse('Collection not found', 'NOT_FOUND'), statusCode: 404 });
    }
    
    const originalCollection = originalResult.rows[0];
    const originalAmount = parseFloat(originalCollection.collected_amount);
    const newAmount = collectedAmount !== undefined ? parseFloat(collectedAmount) : originalAmount;
    const amountDiff = newAmount - originalAmount;
    
    // Update collection
    const updateResult = await client.query(
      `UPDATE collections SET 
        collected_amount = COALESCE($1, collected_amount),
        collection_date = COALESCE($2, collection_date),
        payment_mode = COALESCE($3, payment_mode),
        repayment_method_id = $4,
        transaction_id = $5,
        realization_date = COALESCE($6, realization_date),
        remarks = $7
       WHERE id = $8
       RETURNING *`,
      [collectedAmount, collectionDate, paymentMode, repaymentMethodId || null, transactionId || null, realizationDate, remarks || null, id]
    );
    
    // Update loan balance if amount changed
    if (amountDiff !== 0) {
      const loanId = originalCollection.loan_id;
      const loanResult = await client.query('SELECT * FROM loans WHERE id = $1', [loanId]);
      if (loanResult.rows.length > 0) {
        const loan = loanResult.rows[0];
        const newTotalPaid = parseFloat(loan.total_paid) + amountDiff;
        const newRemaining = parseFloat(loan.total_amount) - newTotalPaid;
        const newStatus = newRemaining <= 0 ? 'closed' : loan.status === 'closed' && newRemaining > 0 ? 'active' : loan.status;
        
        await client.query(
          'UPDATE loans SET total_paid = $1, remaining_balance = $2, status = $3 WHERE id = $4',
          [newTotalPaid, Math.max(0, newRemaining), newStatus, loanId]
        );
      }
    }
    
    await client.query('COMMIT');
    
    const row = updateResult.rows[0];
    const collection = {
      id: row.id.toString(),
      collectionNumber: row.collection_number,
      loanId: row.loan_id.toString(),
      loanNumber: row.loan_number,
      borrowerId: row.borrower_id.toString(),
      borrowerName: row.borrower_name,
      borrowerPhone: row.borrower_phone,
      collectionDate: row.collection_date,
      payDate: row.pay_date,
      installmentNumber: row.installment_number,
      expectedAmount: parseFloat(row.expected_amount),
      collectedAmount: parseFloat(row.collected_amount),
      balanceAmount: parseFloat(row.balance_amount),
      paymentMode: row.payment_mode,
      repaymentMethodId: row.repayment_method_id ? row.repayment_method_id.toString() : null,
      transactionId: row.transaction_id,
      realizationDate: row.realization_date,
      remarks: row.remarks,
      createdAt: row.created_at,
    };
    
    // Audit log
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.COLLECTION,
      entityId: row.id,
      entityName: `${row.collection_number} - ${row.borrower_name}`,
      oldValues: {
        collectedAmount: originalAmount,
        collectionDate: originalCollection.collection_date,
        paymentMode: originalCollection.payment_mode,
        remarks: originalCollection.remarks,
      },
      newValues: {
        collectedAmount: collection.collectedAmount,
        collectionDate: collection.collectionDate,
        paymentMode: collection.paymentMode,
        remarks: collection.remarks,
      }
    });
    
    return sendResponse(res, successResponse(collection, 'Collection updated successfully'));
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating collection:', error);
    return sendResponse(res, errorResponse('Failed to update collection', 'DATABASE_ERROR', error.message));
  } finally {
    client.release();
  }
});

// ============ STATS ============

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const borrowersResult = await pool.query('SELECT COUNT(*) as count FROM borrowers');
    const loansResult = await pool.query("SELECT COUNT(*) as count, COALESCE(SUM(net_disbursed), 0) as disbursed FROM loans WHERE status = 'active'");
    const collectionsResult = await pool.query('SELECT COALESCE(SUM(collected_amount), 0) as total FROM collections');
    const todayResult = await pool.query(
      'SELECT COALESCE(SUM(collected_amount), 0) as total FROM collections WHERE collection_date = CURRENT_DATE'
    );
    const overdueResult = await pool.query(
      "SELECT COUNT(*) as count, COALESCE(SUM(remaining_balance), 0) as amount FROM loans WHERE status = 'overdue'"
    );
    const unrecoverableResult = await pool.query(
      "SELECT COUNT(*) as count, COALESCE(SUM(remaining_balance), 0) as amount FROM loans WHERE status = 'unrecoverable'"
    );
    const unrealizedResult = await pool.query(
      'SELECT COALESCE(SUM(collected_amount), 0) as total FROM collections WHERE realization_date > CURRENT_DATE'
    );
    const totalAmountResult = await pool.query('SELECT COALESCE(SUM(total_amount), 0) as total FROM loans');
    const activeLoansResult = await pool.query("SELECT * FROM loans WHERE status = 'active'");
    
    const totalExpected = parseFloat(totalAmountResult.rows[0].total);
    const totalCollected = parseFloat(collectionsResult.rows[0].total);
    const collectionRate = totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0;
    
    const pendingInstallments = activeLoansResult.rows.reduce((sum, loan) => {
      return sum + Math.ceil(parseFloat(loan.remaining_balance) / parseFloat(loan.emi_amount));
    }, 0);
    
    const stats = {
      totalBorrowers: parseInt(borrowersResult.rows[0].count),
      activeLoans: parseInt(loansResult.rows[0].count),
      totalDisbursed: parseFloat(loansResult.rows[0].disbursed),
      totalCollected,
      todayCollection: parseFloat(todayResult.rows[0].total),
      overdueAmount: parseFloat(overdueResult.rows[0].amount),
      unrecoverableAmount: parseFloat(unrecoverableResult.rows[0].amount),
      unrecoverableLoans: parseInt(unrecoverableResult.rows[0].count),
      collectionRate,
      pendingInstallments,
      unrealizedAmount: parseFloat(unrealizedResult.rows[0].total),
    };
    
    return sendResponse(res, successResponse(stats, 'Dashboard statistics retrieved successfully'));
  } catch (error) {
    console.error('Error fetching stats:', error);
    return sendResponse(res, errorResponse('Failed to fetch statistics', 'DATABASE_ERROR', error.message));
  }
});

// ============ AUDIT LOGS ============

// Get audit logs with filtering and pagination
router.get('/audit-logs', async (req, res) => {
  try {
    const { 
      entityType, 
      entityId, 
      action, 
      userId, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 50,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;
    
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
    
    // Validate sort parameters
    const validSortColumns = ['created_at', 'action', 'entity_type', 'user_name'];
    const validSortOrders = ['ASC', 'DESC'];
    const safeSortBy = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const safeSortOrder = validSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';
    
    // Get total count
    const countQuery = `SELECT COUNT(*) FROM audit_logs ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].count);
    
    // Get paginated results
    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 50, 100); // Max 100 per page
    const offset = (pageNum - 1) * limitNum;
    
    const dataQuery = `
      SELECT * FROM audit_logs 
      ${whereClause}
      ORDER BY ${safeSortBy} ${safeSortOrder}
      LIMIT $${paramIndex++} OFFSET $${paramIndex++}
    `;
    values.push(limitNum, offset);
    
    const dataResult = await pool.query(dataQuery, values);
    
    const auditLogs = dataResult.rows.map(row => ({
      id: row.id.toString(),
      userId: row.user_id ? row.user_id.toString() : null,
      userName: row.user_name,
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id ? row.entity_id.toString() : null,
      entityName: row.entity_name,
      oldValues: row.old_values,
      newValues: row.new_values,
      changes: row.changes,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      requestMethod: row.request_method,
      requestPath: row.request_path,
      notes: row.notes,
      createdAt: row.created_at
    }));
    
    return sendResponse(res, successResponse({
      logs: auditLogs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    }, 'Audit logs retrieved successfully'));
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return sendResponse(res, errorResponse('Failed to fetch audit logs', 'DATABASE_ERROR', error.message));
  }
});

// Get audit log summary/statistics (must be before /:entityType/:entityId)
router.get('/audit-logs/summary/stats', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = '';
    const values = [];
    
    if (startDate && endDate) {
      dateFilter = 'WHERE created_at >= $1 AND created_at <= $2';
      values.push(startDate, endDate);
    } else if (startDate) {
      dateFilter = 'WHERE created_at >= $1';
      values.push(startDate);
    } else if (endDate) {
      dateFilter = 'WHERE created_at <= $1';
      values.push(endDate);
    }
    
    // Actions breakdown
    const actionsQuery = `
      SELECT action, COUNT(*) as count 
      FROM audit_logs ${dateFilter}
      GROUP BY action 
      ORDER BY count DESC
    `;
    const actionsResult = await pool.query(actionsQuery, values);
    
    // Entity types breakdown
    const entitiesQuery = `
      SELECT entity_type, COUNT(*) as count 
      FROM audit_logs ${dateFilter}
      GROUP BY entity_type 
      ORDER BY count DESC
    `;
    const entitiesResult = await pool.query(entitiesQuery, values);
    
    // Recent activity (last 7 days)
    const recentQuery = `
      SELECT DATE(created_at) as date, COUNT(*) as count 
      FROM audit_logs 
      WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
      GROUP BY DATE(created_at) 
      ORDER BY date DESC
    `;
    const recentResult = await pool.query(recentQuery);
    
    // Total count
    const totalQuery = `SELECT COUNT(*) as count FROM audit_logs ${dateFilter}`;
    const totalResult = await pool.query(totalQuery, values);
    
    const stats = {
      totalLogs: parseInt(totalResult.rows[0].count),
      byAction: actionsResult.rows.map(r => ({ action: r.action, count: parseInt(r.count) })),
      byEntityType: entitiesResult.rows.map(r => ({ entityType: r.entity_type, count: parseInt(r.count) })),
      recentActivity: recentResult.rows.map(r => ({ date: r.date, count: parseInt(r.count) }))
    };
    
    return sendResponse(res, successResponse(stats, 'Audit log statistics retrieved successfully'));
  } catch (error) {
    console.error('Error fetching audit statistics:', error);
    return sendResponse(res, errorResponse('Failed to fetch audit statistics', 'DATABASE_ERROR', error.message));
  }
});

// Export audit logs to CSV (lawyer-friendly format)
router.get('/audit-logs/export/csv', async (req, res) => {
  try {
    const { entityType, action, userId, startDate, endDate } = req.query;
    
    // Build filters
    const filters = {};
    if (entityType) filters.entityType = entityType;
    if (action) filters.action = action;
    if (userId) filters.userId = userId;
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    
    // Use the lawyer-friendly export function from audit.js
    const csv = await exportAuditLogs(filters);
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="activity_log_${new Date().toISOString().split('T')[0]}.csv"`);
    return res.send(csv);
  } catch (error) {
    console.error('Error exporting audit logs:', error);
    return sendResponse(res, errorResponse('Failed to export audit logs', 'DATABASE_ERROR', error.message));
  }
});

// Get recent activity for dashboard (must be before /:entityType/:entityId)
router.get('/audit-logs/recent/activity', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const query = `
      SELECT 
        id, user_id, user_name, action, entity_type, entity_id, entity_name,
        created_at
      FROM audit_logs 
      ORDER BY created_at DESC
      LIMIT $1
    `;
    
    const result = await pool.query(query, [limit]);
    
    return sendResponse(res, successResponse(result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      userName: row.user_name,
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id,
      entityName: row.entity_name,
      createdAt: row.created_at
    })), 'Recent activity retrieved successfully'));
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    return sendResponse(res, errorResponse('Failed to fetch recent activity', 'DATABASE_ERROR', error.message));
  }
});

// Get audit history for a specific entity
router.get('/audit-logs/:entityType/:entityId', async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    
    const result = await pool.query(
      `SELECT * FROM audit_logs 
       WHERE entity_type = $1 AND entity_id = $2
       ORDER BY created_at DESC`,
      [entityType, entityId]
    );
    
    const history = result.rows.map(row => ({
      id: row.id.toString(),
      userId: row.user_id ? row.user_id.toString() : null,
      userName: row.user_name,
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id ? row.entity_id.toString() : null,
      entityName: row.entity_name,
      oldValues: row.old_values,
      newValues: row.new_values,
      changes: row.changes,
      ipAddress: row.ip_address,
      requestMethod: row.request_method,
      requestPath: row.request_path,
      notes: row.notes,
      createdAt: row.created_at
    }));
    
    return sendResponse(res, successResponse(history, `Audit history for ${entityType} ${entityId} retrieved successfully`));
  } catch (error) {
    console.error('Error fetching entity audit history:', error);
    return sendResponse(res, errorResponse('Failed to fetch audit history', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// AUTH AUDIT ENDPOINTS
// ============================================

// Track login event
router.post('/audit-logs/auth/login', async (req, res) => {
  try {
    const { userId, userName } = req.body;
    
    // Parse userId to integer if possible, otherwise use null
    const parsedUserId = userId ? parseInt(userId, 10) : null;
    const validUserId = !isNaN(parsedUserId) && parsedUserId > 0 ? parsedUserId : null;
    
    await logAudit({
      req,
      action: AuditActions.LOGIN,
      entityType: EntityTypes.STAFF,
      entityId: userId,
      entityName: userName,
      userId: validUserId,
      userName,
      notes: 'User logged in'
    });
    
    return sendResponse(res, successResponse(null, 'Login tracked successfully'));
  } catch (error) {
    console.error('Error tracking login:', error);
    return sendResponse(res, errorResponse('Failed to track login', 'DATABASE_ERROR', error.message));
  }
});

// Track logout event
router.post('/audit-logs/auth/logout', async (req, res) => {
  try {
    const { userId, userName } = req.body;
    
    // Parse userId to integer if possible, otherwise use null
    const parsedUserId = userId ? parseInt(userId, 10) : null;
    const validUserId = !isNaN(parsedUserId) && parsedUserId > 0 ? parsedUserId : null;
    
    await logAudit({
      req,
      action: AuditActions.LOGOUT,
      entityType: EntityTypes.STAFF,
      entityId: userId,
      entityName: userName,
      userId: validUserId,
      userName,
      notes: 'User logged out'
    });
    
    return sendResponse(res, successResponse(null, 'Logout tracked successfully'));
  } catch (error) {
    console.error('Error tracking logout:', error);
    return sendResponse(res, errorResponse('Failed to track logout', 'DATABASE_ERROR', error.message));
  }
});

// ============================================
// AUTH ENDPOINTS
// ============================================

// Login - authenticate user
router.post('/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return sendResponse(res, validationErrorResponse(['Username and password are required']));
    }
    
    // Find staff by username
    const result = await pool.query(
      'SELECT id, employee_code, full_name, role, phone, email, username, password_hash, status FROM staff WHERE username = $1',
      [username.toLowerCase()]
    );
    
    if (result.rows.length === 0) {
      return sendResponse(res, errorResponse('Invalid username or password', 'AUTH_FAILED', null, 401));
    }
    
    const staff = result.rows[0];
    
    // Check if user is active
    if (staff.status !== 'active') {
      return sendResponse(res, errorResponse('Account is inactive', 'ACCOUNT_INACTIVE', null, 401));
    }
    
    // Verify password (plain text comparison for demo - use bcrypt in production)
    if (staff.password_hash !== password) {
      return sendResponse(res, errorResponse('Invalid username or password', 'AUTH_FAILED', null, 401));
    }
    
    const user = {
      id: staff.id.toString(),
      employeeCode: staff.employee_code,
      username: staff.username,
      fullName: staff.full_name,
      role: staff.role,
      email: staff.email,
      phone: staff.phone,
    };
    
    // Log the login
    await logAudit({
      req,
      action: AuditActions.LOGIN,
      entityType: EntityTypes.STAFF,
      entityId: staff.id,
      entityName: staff.full_name,
      userId: staff.id,
      userName: staff.full_name,
      userRole: staff.role,
      notes: 'User logged in via database authentication'
    });
    
    return sendResponse(res, successResponse(user, 'Login successful'));
  } catch (error) {
    console.error('Error during login:', error);
    return sendResponse(res, errorResponse('Login failed', 'DATABASE_ERROR', error.message));
  }
});

// Change password
router.put('/auth/change-password', async (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;
    
    if (!userId || !currentPassword || !newPassword) {
      return sendResponse(res, validationErrorResponse(['User ID, current password, and new password are required']));
    }
    
    // Validate new password
    if (newPassword.length < 6) {
      return sendResponse(res, validationErrorResponse(['New password must be at least 6 characters']));
    }
    
    if (currentPassword === newPassword) {
      return sendResponse(res, validationErrorResponse(['New password must be different from current password']));
    }
    
    // Get user from database
    const userResult = await pool.query(
      'SELECT id, full_name, role, password_hash FROM staff WHERE id = $1',
      [parseInt(userId, 10)]
    );
    
    if (userResult.rows.length === 0) {
      return sendResponse(res, notFoundResponse('staff', userId));
    }
    
    const user = userResult.rows[0];
    
    // Verify current password
    if (user.password_hash !== currentPassword) {
      return sendResponse(res, errorResponse('Current password is incorrect', 'INVALID_PASSWORD', null, 400));
    }
    
    // Update password
    await pool.query(
      'UPDATE staff SET password_hash = $1 WHERE id = $2',
      [newPassword, parseInt(userId, 10)]
    );
    
    // Log the password change
    await logAudit({
      req,
      action: AuditActions.UPDATE,
      entityType: EntityTypes.STAFF,
      entityId: user.id,
      entityName: user.full_name,
      userId: user.id,
      userName: user.full_name,
      userRole: user.role,
      notes: 'Password changed',
      changes: { password: { old: '******', new: '******' } }
    });
    
    return sendResponse(res, successResponse(null, 'Password changed successfully'));
  } catch (error) {
    console.error('Error changing password:', error);
    return sendResponse(res, errorResponse('Failed to change password', 'DATABASE_ERROR', error.message));
  }
});

// Get current user info
router.get('/auth/me', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    
    if (!userId) {
      return sendResponse(res, errorResponse('Not authenticated', 'AUTH_REQUIRED', null, 401));
    }
    
    const result = await pool.query(
      'SELECT id, employee_code, full_name, role, phone, email, username, status FROM staff WHERE id = $1',
      [parseInt(userId, 10)]
    );
    
    if (result.rows.length === 0) {
      return sendResponse(res, notFoundResponse('staff', userId));
    }
    
    const staff = result.rows[0];
    const user = {
      id: staff.id.toString(),
      employeeCode: staff.employee_code,
      username: staff.username,
      fullName: staff.full_name,
      role: staff.role,
      email: staff.email,
      phone: staff.phone,
    };
    
    return sendResponse(res, successResponse(user, 'User retrieved successfully'));
  } catch (error) {
    console.error('Error fetching user:', error);
    return sendResponse(res, errorResponse('Failed to fetch user', 'DATABASE_ERROR', error.message));
  }
});

export default router;
