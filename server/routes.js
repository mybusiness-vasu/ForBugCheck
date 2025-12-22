import express from 'express';
import { pool } from './db.js';

const router = express.Router();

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
      gender: row.gender,
      phone: row.phone,
      email: row.email,
      govtId: row.govt_id,
      pan: row.pan,
      address: row.address,
      city: row.city,
      state: row.state,
      pinCode: row.pin_code,
      createdAt: row.created_at,
      createdBy: row.created_by,
    }));
    res.json(borrowers);
  } catch (error) {
    console.error('Error fetching borrowers:', error);
    res.status(500).json({ error: 'Failed to fetch borrowers' });
  }
});

// Add borrower
router.post('/borrowers', async (req, res) => {
  try {
    const { fullName, displayName, gender, phone, email, govtId, pan, address, city, state, pinCode, createdBy } = req.body;
    
    // Get next borrower code
    const codeResult = await pool.query('SELECT COUNT(*) as count FROM borrowers');
    const code = `BOR${String(parseInt(codeResult.rows[0].count) + 1).padStart(3, '0')}`;
    
    const result = await pool.query(
      `INSERT INTO borrowers (code, full_name, display_name, gender, phone, email, govt_id, pan, address, city, state, pin_code, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [code, fullName, displayName, gender, phone, email, govtId, pan, address, city, state, pinCode, createdBy || '1']
    );
    
    const row = result.rows[0];
    const borrower = {
      id: row.id.toString(),
      code: row.code,
      fullName: row.full_name,
      displayName: row.display_name,
      gender: row.gender,
      phone: row.phone,
      email: row.email,
      govtId: row.govt_id,
      pan: row.pan,
      address: row.address,
      city: row.city,
      state: row.state,
      pinCode: row.pin_code,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };
    
    res.status(201).json(borrower);
  } catch (error) {
    console.error('Error adding borrower:', error);
    res.status(500).json({ error: 'Failed to add borrower' });
  }
});

// Update borrower
router.put('/borrowers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, displayName, gender, phone, email, govtId, pan, address, city, state, pinCode } = req.body;
    
    const result = await pool.query(
      `UPDATE borrowers 
       SET full_name = $1, display_name = $2, gender = $3, phone = $4, email = $5, 
           govt_id = $6, pan = $7, address = $8, city = $9, state = $10, pin_code = $11
       WHERE id = $12
       RETURNING *`,
      [fullName, displayName, gender, phone, email, govtId, pan, address, city, state, pinCode, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Borrower not found' });
    }
    
    const row = result.rows[0];
    const borrower = {
      id: row.id.toString(),
      code: row.code,
      fullName: row.full_name,
      displayName: row.display_name,
      gender: row.gender,
      phone: row.phone,
      email: row.email,
      govtId: row.govt_id,
      pan: row.pan,
      address: row.address,
      city: row.city,
      state: row.state,
      pinCode: row.pin_code,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };
    
    res.json(borrower);
  } catch (error) {
    console.error('Error updating borrower:', error);
    res.status(500).json({ error: 'Failed to update borrower' });
  }
});

// Delete borrower
router.delete('/borrowers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check for active loans
    const loansResult = await pool.query(
      "SELECT COUNT(*) as count FROM loans WHERE borrower_id = $1 AND status != 'closed'",
      [id]
    );
    
    if (parseInt(loansResult.rows[0].count) > 0) {
      return res.status(400).json({ 
        error: `Cannot delete borrower. They have ${loansResult.rows[0].count} active loan(s). Please close all loans before deleting.` 
      });
    }
    
    await pool.query('DELETE FROM borrowers WHERE id = $1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting borrower:', error);
    res.status(500).json({ error: 'Failed to delete borrower' });
  }
});

// ============ LOAN TYPES ============

// Get all loan types
router.get('/loan-types', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM loan_types ORDER BY created_at DESC');
    const loanTypes = result.rows.map(row => ({
      id: row.id.toString(),
      name: row.name,
      description: row.description,
      interestRate: parseFloat(row.interest_rate),
      minAmount: parseFloat(row.min_amount),
      maxAmount: parseFloat(row.max_amount),
      minTenure: row.min_tenure,
      maxTenure: row.max_tenure,
      repaymentFrequency: row.repayment_frequency,
      processingFee: parseFloat(row.processing_fee),
      createdAt: row.created_at,
    }));
    res.json(loanTypes);
  } catch (error) {
    console.error('Error fetching loan types:', error);
    res.status(500).json({ error: 'Failed to fetch loan types' });
  }
});

// Add loan type
router.post('/loan-types', async (req, res) => {
  try {
    const { name, description, interestRate, minAmount, maxAmount, minTenure, maxTenure, repaymentFrequency, processingFee } = req.body;
    
    const result = await pool.query(
      `INSERT INTO loan_types (name, description, interest_rate, min_amount, max_amount, min_tenure, max_tenure, repayment_frequency, processing_fee)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [name, description, interestRate, minAmount, maxAmount, minTenure, maxTenure, repaymentFrequency, processingFee]
    );
    
    const row = result.rows[0];
    const loanType = {
      id: row.id.toString(),
      name: row.name,
      description: row.description,
      interestRate: parseFloat(row.interest_rate),
      minAmount: parseFloat(row.min_amount),
      maxAmount: parseFloat(row.max_amount),
      minTenure: row.min_tenure,
      maxTenure: row.max_tenure,
      repaymentFrequency: row.repayment_frequency,
      processingFee: parseFloat(row.processing_fee),
      createdAt: row.created_at,
    };
    
    res.status(201).json(loanType);
  } catch (error) {
    console.error('Error adding loan type:', error);
    res.status(500).json({ error: 'Failed to add loan type' });
  }
});

// Update loan type
router.put('/loan-types/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, interestRate, minAmount, maxAmount, minTenure, maxTenure, repaymentFrequency, processingFee } = req.body;
    
    const result = await pool.query(
      `UPDATE loan_types 
       SET name = $1, description = $2, interest_rate = $3, min_amount = $4, max_amount = $5,
           min_tenure = $6, max_tenure = $7, repayment_frequency = $8, processing_fee = $9
       WHERE id = $10
       RETURNING *`,
      [name, description, interestRate, minAmount, maxAmount, minTenure, maxTenure, repaymentFrequency, processingFee, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Loan type not found' });
    }
    
    const row = result.rows[0];
    const loanType = {
      id: row.id.toString(),
      name: row.name,
      description: row.description,
      interestRate: parseFloat(row.interest_rate),
      minAmount: parseFloat(row.min_amount),
      maxAmount: parseFloat(row.max_amount),
      minTenure: row.min_tenure,
      maxTenure: row.max_tenure,
      repaymentFrequency: row.repayment_frequency,
      processingFee: parseFloat(row.processing_fee),
      createdAt: row.created_at,
    };
    
    res.json(loanType);
  } catch (error) {
    console.error('Error updating loan type:', error);
    res.status(500).json({ error: 'Failed to update loan type' });
  }
});

// Delete loan type
router.delete('/loan-types/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM loan_types WHERE id = $1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting loan type:', error);
    res.status(500).json({ error: 'Failed to delete loan type' });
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
      email: row.email,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
    }));
    res.json(staff);
  } catch (error) {
    console.error('Error fetching staff:', error);
    res.status(500).json({ error: 'Failed to fetch staff' });
  }
});

// Add staff
router.post('/staff', async (req, res) => {
  try {
    const { fullName, role, phone, email, address, joiningDate, status } = req.body;
    
    // Get next employee code
    const codeResult = await pool.query("SELECT COUNT(*) as count FROM staff WHERE role = $1", [role]);
    const count = parseInt(codeResult.rows[0].count) + 1;
    const employeeCode = `EMP${String(count).padStart(3, '0')}`;
    
    const result = await pool.query(
      `INSERT INTO staff (employee_code, full_name, role, phone, email, address, joining_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [employeeCode, fullName, role, phone, email, address, joiningDate, status || 'active']
    );
    
    const row = result.rows[0];
    const staffMember = {
      id: row.id.toString(),
      employeeCode: row.employee_code,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone,
      email: row.email,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
    };
    
    res.status(201).json(staffMember);
  } catch (error) {
    console.error('Error adding staff:', error);
    res.status(500).json({ error: 'Failed to add staff' });
  }
});

// Update staff
router.put('/staff/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, role, phone, email, address, joiningDate, status } = req.body;
    
    const result = await pool.query(
      `UPDATE staff 
       SET full_name = $1, role = $2, phone = $3, email = $4, address = $5, joining_date = $6, status = $7
       WHERE id = $8
       RETURNING *`,
      [fullName, role, phone, email, address, joiningDate, status, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Staff not found' });
    }
    
    const row = result.rows[0];
    const staffMember = {
      id: row.id.toString(),
      employeeCode: row.employee_code,
      fullName: row.full_name,
      role: row.role,
      phone: row.phone,
      email: row.email,
      address: row.address,
      joiningDate: row.joining_date,
      status: row.status,
    };
    
    res.json(staffMember);
  } catch (error) {
    console.error('Error updating staff:', error);
    res.status(500).json({ error: 'Failed to update staff' });
  }
});

// Delete staff
router.delete('/staff/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM staff WHERE id = $1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting staff:', error);
    res.status(500).json({ error: 'Failed to delete staff' });
  }
});

// ============ REPAYMENT METHODS ============

// Get all repayment methods
router.get('/repayment-methods', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM repayment_methods ORDER BY created_at DESC');
    const methods = result.rows.map(row => ({
      id: row.id.toString(),
      name: row.name,
      type: row.type,
      receivingBank: row.receiving_bank,
      accountNumber: row.account_number,
      branchLocation: row.branch_location,
      expectedRealizationDays: row.expected_realization_days,
      isActive: row.is_active,
      createdAt: row.created_at,
      createdBy: row.created_by,
    }));
    res.json(methods);
  } catch (error) {
    console.error('Error fetching repayment methods:', error);
    res.status(500).json({ error: 'Failed to fetch repayment methods' });
  }
});

// Add repayment method
router.post('/repayment-methods', async (req, res) => {
  try {
    const { name, type, receivingBank, accountNumber, branchLocation, expectedRealizationDays, isActive } = req.body;
    
    const result = await pool.query(
      `INSERT INTO repayment_methods (name, type, receiving_bank, account_number, branch_location, expected_realization_days, is_active, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, type, receivingBank, accountNumber, branchLocation, expectedRealizationDays || 0, isActive !== false, '1']
    );
    
    const row = result.rows[0];
    const method = {
      id: row.id.toString(),
      name: row.name,
      type: row.type,
      receivingBank: row.receiving_bank,
      accountNumber: row.account_number,
      branchLocation: row.branch_location,
      expectedRealizationDays: row.expected_realization_days,
      isActive: row.is_active,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };
    
    res.status(201).json(method);
  } catch (error) {
    console.error('Error adding repayment method:', error);
    res.status(500).json({ error: 'Failed to add repayment method' });
  }
});

// Update repayment method
router.put('/repayment-methods/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, receivingBank, accountNumber, branchLocation, expectedRealizationDays, isActive } = req.body;
    
    const result = await pool.query(
      `UPDATE repayment_methods 
       SET name = $1, type = $2, receiving_bank = $3, account_number = $4, 
           branch_location = $5, expected_realization_days = $6, is_active = $7
       WHERE id = $8
       RETURNING *`,
      [name, type, receivingBank, accountNumber, branchLocation, expectedRealizationDays, isActive, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Repayment method not found' });
    }
    
    const row = result.rows[0];
    const method = {
      id: row.id.toString(),
      name: row.name,
      type: row.type,
      receivingBank: row.receiving_bank,
      accountNumber: row.account_number,
      branchLocation: row.branch_location,
      expectedRealizationDays: row.expected_realization_days,
      isActive: row.is_active,
      createdAt: row.created_at,
      createdBy: row.created_by,
    };
    
    res.json(method);
  } catch (error) {
    console.error('Error updating repayment method:', error);
    res.status(500).json({ error: 'Failed to update repayment method' });
  }
});

// Delete repayment method
router.delete('/repayment-methods/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM repayment_methods WHERE id = $1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting repayment method:', error);
    res.status(500).json({ error: 'Failed to delete repayment method' });
  }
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
    }));
    res.json(loans);
  } catch (error) {
    console.error('Error fetching loans:', error);
    res.status(500).json({ error: 'Failed to fetch loans' });
  }
});

// Add loan
router.post('/loans', async (req, res) => {
  try {
    const { borrowerId, borrowerName, loanTypeId, loanTypeName, principalAmount, interestRate, tenure, repaymentFrequency, 
            emiAmount, totalInterest, totalAmount, processingFee, netDisbursed, disbursementDate, startDate, endDate, 
            status, createdBy } = req.body;
    
    // Get next loan number
    const codeResult = await pool.query('SELECT COUNT(*) as count FROM loans');
    const loanNumber = `LN${String(parseInt(codeResult.rows[0].count) + 1).padStart(5, '0')}`;
    
    const result = await pool.query(
      `INSERT INTO loans (loan_number, borrower_id, borrower_name, loan_type_id, loan_type_name, principal_amount, 
                          interest_rate, tenure, repayment_frequency, emi_amount, total_interest, total_amount, 
                          processing_fee, net_disbursed, disbursement_date, start_date, end_date, status, 
                          total_paid, remaining_balance, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
       RETURNING *`,
      [loanNumber, borrowerId, borrowerName, loanTypeId, loanTypeName, principalAmount, interestRate, tenure, 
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
    
    res.status(201).json(loan);
  } catch (error) {
    console.error('Error adding loan:', error);
    res.status(500).json({ error: 'Failed to add loan' });
  }
});

// Update loan
router.put('/loans/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Build dynamic update query
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    const fieldMap = {
      status: 'status',
      totalPaid: 'total_paid',
      remainingBalance: 'remaining_balance',
    };
    
    Object.keys(updates).forEach(key => {
      if (fieldMap[key]) {
        fields.push(`${fieldMap[key]} = $${paramCount}`);
        values.push(updates[key]);
        paramCount++;
      }
    });
    
    if (fields.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }
    
    values.push(id);
    const query = `UPDATE loans SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Loan not found' });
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
      createdBy: row.created_by,
      createdAt: row.created_at,
    };
    
    res.json(loan);
  } catch (error) {
    console.error('Error updating loan:', error);
    res.status(500).json({ error: 'Failed to update loan' });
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
      transactionId: row.transaction_id,
      realizationDate: row.realization_date,
      remarks: row.remarks,
      createdAt: row.created_at,
    }));
    res.json(collections);
  } catch (error) {
    console.error('Error fetching collections:', error);
    res.status(500).json({ error: 'Failed to fetch collections' });
  }
});

// Add collection
router.post('/collections', async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const { loanId, loanNumber, borrowerId, borrowerName, borrowerPhone, collectionDate, payDate, 
            installmentNumber, expectedAmount, collectedAmount, balanceAmount, paymentMode, 
            transactionId, realizationDate, remarks } = req.body;
    
    // Get next collection number
    const codeResult = await client.query('SELECT COUNT(*) as count FROM collections');
    const collectionNumber = `COL${String(parseInt(codeResult.rows[0].count) + 1).padStart(5, '0')}`;
    
    // Insert collection
    const collectionResult = await client.query(
      `INSERT INTO collections (collection_number, loan_id, loan_number, borrower_id, borrower_name, borrower_phone,
                                collection_date, pay_date, installment_number, expected_amount, collected_amount, 
                                balance_amount, payment_mode, transaction_id, realization_date, remarks)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
       RETURNING *`,
      [collectionNumber, loanId, loanNumber, borrowerId, borrowerName, borrowerPhone, collectionDate, payDate, 
       installmentNumber, expectedAmount, collectedAmount, balanceAmount || 0, paymentMode, transactionId, 
       realizationDate, remarks]
    );
    
    // Update loan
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
      transactionId: row.transaction_id,
      realizationDate: row.realization_date,
      remarks: row.remarks,
      createdAt: row.created_at,
    };
    
    res.status(201).json(collection);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error adding collection:', error);
    res.status(500).json({ error: 'Failed to add collection' });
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
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;
