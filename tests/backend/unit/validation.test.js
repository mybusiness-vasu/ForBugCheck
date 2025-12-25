/**
 * Frontend Validation Unit Tests
 * Source of Truth: Frontend Form Validations (Borrowers.tsx, Staff.tsx, etc.)
 * 
 * Tests all validation rules as implemented in the React frontend forms
 */

// Validation Functions (matching frontend logic)

// Phone validation: exactly 10 digits
function validatePhone(phone) {
  if (!phone) return { valid: false, message: 'Phone is required' };
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length !== 10) return { valid: false, message: 'Phone must be exactly 10 digits' };
  return { valid: true };
}

// Landline validation: 6-11 digits
function validateLandline(landline) {
  if (!landline) return { valid: true }; // Optional field
  const cleaned = landline.replace(/\D/g, '');
  if (cleaned.length < 6 || cleaned.length > 11) {
    return { valid: false, message: 'Landline must be 6-11 digits' };
  }
  return { valid: true };
}

// Email validation
function validateEmail(email) {
  if (!email) return { valid: true }; // Optional field
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Invalid email format' };
  }
  return { valid: true };
}

// IFSC validation: 4 letters + 0 + 6 alphanumeric
function validateIFSC(ifscCode) {
  if (!ifscCode) return { valid: true }; // Optional for cash payments
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  if (!ifscRegex.test(ifscCode.toUpperCase())) {
    return { valid: false, message: 'IFSC must be in format: ABCD0123456' };
  }
  return { valid: true };
}

// PAN validation: 5 letters + 4 digits + 1 letter
function validatePAN(pan) {
  if (!pan) return { valid: true }; // Optional field
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
  if (!panRegex.test(pan.toUpperCase())) {
    return { valid: false, message: 'PAN must be in format: ABCDE1234F' };
  }
  return { valid: true };
}

// GST validation: 15 characters
function validateGST(gst) {
  if (!gst) return { valid: true }; // Optional field
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$/;
  if (!gstRegex.test(gst.toUpperCase())) {
    return { valid: false, message: 'Invalid GST format' };
  }
  return { valid: true };
}

// Pin Code validation: exactly 6 digits
function validatePinCode(pinCode) {
  if (!pinCode) return { valid: true }; // Optional field
  const cleaned = pinCode.replace(/\D/g, '');
  if (cleaned.length !== 6) {
    return { valid: false, message: 'Pin code must be exactly 6 digits' };
  }
  return { valid: true };
}

// Password validation: minimum 6 characters
function validatePassword(password) {
  if (!password) return { valid: false, message: 'Password is required' };
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters' };
  }
  return { valid: true };
}

// Positive number validation
function validatePositiveNumber(value, fieldName) {
  if (value === null || value === undefined) return { valid: true }; // Let required validation handle this
  if (typeof value !== 'number' || isNaN(value) || value < 0) {
    return { valid: false, message: `${fieldName} must be a positive number` };
  }
  return { valid: true };
}

// Required string validation
function validateRequired(value, fieldName) {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return { valid: false, message: `${fieldName} is required` };
  }
  return { valid: true };
}

// Enum validation
function validateEnum(value, allowedValues, fieldName) {
  if (!value) return { valid: true }; // Let required validation handle this
  if (!allowedValues.includes(value)) {
    return { valid: false, message: `${fieldName} must be one of: ${allowedValues.join(', ')}` };
  }
  return { valid: true };
}

// Date validation
function validateDate(value, fieldName) {
  if (!value) return { valid: true }; // Let required validation handle this
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return { valid: false, message: `${fieldName} must be a valid date` };
  }
  return { valid: true };
}

// ============================================================================
// TEST RUNNER
// ============================================================================

const results = { passed: 0, failed: 0, errors: [] };

function test(name, result) {
  if (result) {
    console.log(`✅ ${name}`);
    results.passed++;
  } else {
    console.log(`❌ ${name}`);
    results.failed++;
    results.errors.push(name);
  }
}

console.log('\n' + '='.repeat(60));
console.log('FRONTEND VALIDATION UNIT TESTS');
console.log('='.repeat(60));

// ============================================================================
// PHONE VALIDATION TESTS (Borrowers.tsx, Staff.tsx)
// ============================================================================

console.log('\n--- Phone Validation Tests ---\n');

test('VAL-001: Valid 10-digit phone', validatePhone('9876543210').valid === true);
test('VAL-002: Invalid 9-digit phone', validatePhone('987654321').valid === false);
test('VAL-003: Invalid 11-digit phone', validatePhone('98765432100').valid === false);
test('VAL-004: Empty phone fails', validatePhone('').valid === false);
test('VAL-005: Phone with spaces formatted', validatePhone('987 654 3210').valid === true);
test('VAL-006: Phone with dashes formatted', validatePhone('987-654-3210').valid === true);
test('VAL-007: Null phone fails', validatePhone(null).valid === false);

// ============================================================================
// LANDLINE VALIDATION TESTS (Borrowers.tsx, Staff.tsx)
// ============================================================================

console.log('\n--- Landline Validation Tests ---\n');

test('VAL-008: Valid 6-digit landline', validateLandline('044123').valid === true);
test('VAL-009: Valid 11-digit landline', validateLandline('04412345678').valid === true);
test('VAL-010: Invalid 5-digit landline', validateLandline('04412').valid === false);
test('VAL-011: Invalid 12-digit landline', validateLandline('044123456789').valid === false);
test('VAL-012: Empty landline allowed (optional)', validateLandline('').valid === true);
test('VAL-013: Null landline allowed (optional)', validateLandline(null).valid === true);

// ============================================================================
// EMAIL VALIDATION TESTS
// ============================================================================

console.log('\n--- Email Validation Tests ---\n');

test('VAL-014: Valid email', validateEmail('test@example.com').valid === true);
test('VAL-015: Valid email with subdomain', validateEmail('test@sub.example.com').valid === true);
test('VAL-016: Invalid email - no @', validateEmail('testexample.com').valid === false);
test('VAL-017: Invalid email - no domain', validateEmail('test@').valid === false);
test('VAL-018: Empty email allowed (optional)', validateEmail('').valid === true);
test('VAL-019: Email with numbers', validateEmail('test123@example.com').valid === true);

// ============================================================================
// IFSC VALIDATION TESTS (NewRepaymentMethod.tsx)
// ============================================================================

console.log('\n--- IFSC Validation Tests ---\n');

test('VAL-020: Valid IFSC - SBIN0001234', validateIFSC('SBIN0001234').valid === true);
test('VAL-021: Valid IFSC - HDFC0123456', validateIFSC('HDFC0123456').valid === true);
test('VAL-022: Invalid IFSC - missing 0', validateIFSC('SBIN1001234').valid === false);
test('VAL-023: Invalid IFSC - too short', validateIFSC('SBIN01234').valid === false);
test('VAL-024: Invalid IFSC - too long', validateIFSC('SBIN00012345').valid === false);
test('VAL-025: Invalid IFSC - numbers in first 4', validateIFSC('SB1N0001234').valid === false);
test('VAL-026: IFSC with lowercase (converted)', validateIFSC('sbin0001234').valid === true);
test('VAL-027: Empty IFSC allowed (conditional)', validateIFSC('').valid === true);

// ============================================================================
// PAN VALIDATION TESTS
// ============================================================================

console.log('\n--- PAN Validation Tests ---\n');

test('VAL-028: Valid PAN - ABCDE1234F', validatePAN('ABCDE1234F').valid === true);
test('VAL-029: Invalid PAN - wrong format', validatePAN('12345ABCDE').valid === false);
test('VAL-030: Invalid PAN - too short', validatePAN('ABCDE1234').valid === false);
test('VAL-031: Invalid PAN - too long', validatePAN('ABCDE1234FG').valid === false);
test('VAL-032: PAN with lowercase (converted)', validatePAN('abcde1234f').valid === true);
test('VAL-033: Empty PAN allowed (optional)', validatePAN('').valid === true);

// ============================================================================
// GST VALIDATION TESTS
// ============================================================================

console.log('\n--- GST Validation Tests ---\n');

test('VAL-034: Valid GST - 33AABCT1234A1Z5', validateGST('33AABCT1234A1Z5').valid === true);
test('VAL-035: Invalid GST - wrong length', validateGST('33AABCT1234A1Z').valid === false);
test('VAL-036: Invalid GST - wrong format', validateGST('AABCT123433A1Z5').valid === false);
test('VAL-037: Empty GST allowed (optional)', validateGST('').valid === true);

// ============================================================================
// PIN CODE VALIDATION TESTS
// ============================================================================

console.log('\n--- Pin Code Validation Tests ---\n');

test('VAL-038: Valid 6-digit pin', validatePinCode('600001').valid === true);
test('VAL-039: Invalid 5-digit pin', validatePinCode('60001').valid === false);
test('VAL-040: Invalid 7-digit pin', validatePinCode('6000011').valid === false);
test('VAL-041: Empty pin allowed (optional)', validatePinCode('').valid === true);
test('VAL-042: Pin with spaces', validatePinCode('600 001').valid === true);

// ============================================================================
// PASSWORD VALIDATION TESTS (Staff.tsx)
// ============================================================================

console.log('\n--- Password Validation Tests ---\n');

test('VAL-043: Valid password - 6 chars', validatePassword('pass12').valid === true);
test('VAL-044: Valid password - longer', validatePassword('password123').valid === true);
test('VAL-045: Invalid password - 5 chars', validatePassword('pass1').valid === false);
test('VAL-046: Empty password fails', validatePassword('').valid === false);
test('VAL-047: Null password fails', validatePassword(null).valid === false);

// ============================================================================
// POSITIVE NUMBER VALIDATION TESTS
// ============================================================================

console.log('\n--- Positive Number Validation Tests ---\n');

test('VAL-048: Positive number valid', validatePositiveNumber(100, 'Amount').valid === true);
test('VAL-049: Zero is valid positive', validatePositiveNumber(0, 'Amount').valid === true);
test('VAL-050: Negative number invalid', validatePositiveNumber(-100, 'Amount').valid === false);
test('VAL-051: Decimal number valid', validatePositiveNumber(12.5, 'Rate').valid === true);
test('VAL-052: NaN is invalid', validatePositiveNumber(NaN, 'Amount').valid === false);
test('VAL-053: String is invalid', validatePositiveNumber('100', 'Amount').valid === false);

// ============================================================================
// REQUIRED FIELD VALIDATION TESTS
// ============================================================================

console.log('\n--- Required Field Validation Tests ---\n');

test('VAL-054: Non-empty string valid', validateRequired('Test', 'Name').valid === true);
test('VAL-055: Empty string fails', validateRequired('', 'Name').valid === false);
test('VAL-056: Whitespace only fails', validateRequired('   ', 'Name').valid === false);
test('VAL-057: Null fails', validateRequired(null, 'Name').valid === false);
test('VAL-058: Undefined fails', validateRequired(undefined, 'Name').valid === false);
test('VAL-059: Number is valid', validateRequired(123, 'ID').valid === true);
test('VAL-060: Zero fails (JS falsy)', validateRequired(0, 'ID').valid === false);

// ============================================================================
// ENUM VALIDATION TESTS
// ============================================================================

console.log('\n--- Enum Validation Tests ---\n');

const borrowerTypes = ['individual', 'company'];
const genders = ['male', 'female', 'other'];
const roles = ['staff', 'admin'];
const statuses = ['active', 'inactive'];
const repaymentFrequencies = ['daily', 'weekly', 'monthly'];
const paymentModes = ['cash', 'upi', 'bank_transfer', 'cheque'];
const foreClosureStatuses = ['none', 'deceased', 'missing', 'absconded', 'defaulted'];

test('VAL-061: Valid borrower type - individual', validateEnum('individual', borrowerTypes, 'Type').valid === true);
test('VAL-062: Valid borrower type - company', validateEnum('company', borrowerTypes, 'Type').valid === true);
test('VAL-063: Invalid borrower type', validateEnum('business', borrowerTypes, 'Type').valid === false);
test('VAL-064: Valid gender - male', validateEnum('male', genders, 'Gender').valid === true);
test('VAL-065: Valid role - admin', validateEnum('admin', roles, 'Role').valid === true);
test('VAL-066: Invalid role', validateEnum('manager', roles, 'Role').valid === false);
test('VAL-067: Valid status - active', validateEnum('active', statuses, 'Status').valid === true);
test('VAL-068: Valid frequency - daily', validateEnum('daily', repaymentFrequencies, 'Frequency').valid === true);
test('VAL-069: Valid frequency - weekly', validateEnum('weekly', repaymentFrequencies, 'Frequency').valid === true);
test('VAL-070: Valid frequency - monthly', validateEnum('monthly', repaymentFrequencies, 'Frequency').valid === true);
test('VAL-071: Invalid frequency', validateEnum('yearly', repaymentFrequencies, 'Frequency').valid === false);
test('VAL-072: Valid payment mode - cash', validateEnum('cash', paymentModes, 'Mode').valid === true);
test('VAL-073: Valid payment mode - upi', validateEnum('upi', paymentModes, 'Mode').valid === true);
test('VAL-074: Invalid payment mode', validateEnum('crypto', paymentModes, 'Mode').valid === false);
test('VAL-075: Valid foreclosure - deceased', validateEnum('deceased', foreClosureStatuses, 'Foreclosure').valid === true);

// ============================================================================
// DATE VALIDATION TESTS
// ============================================================================

console.log('\n--- Date Validation Tests ---\n');

test('VAL-076: Valid ISO date', validateDate('2024-01-15', 'Date').valid === true);
test('VAL-077: Valid date object', validateDate(new Date(), 'Date').valid === true);
test('VAL-078: Invalid date string', validateDate('not-a-date', 'Date').valid === false);
test('VAL-079: Empty date allowed', validateDate('', 'Date').valid === true);

// ============================================================================
// COMPOUND VALIDATION TESTS (Form-level)
// ============================================================================

console.log('\n--- Compound Validation Tests ---\n');

// Borrower form validation
function validateBorrowerForm(data) {
  const errors = [];
  if (!validateRequired(data.fullName, 'Full Name').valid) errors.push('fullName');
  if (!validatePhone(data.phone).valid) errors.push('phone');
  if (!validateRequired(data.govtId, 'Govt ID').valid) errors.push('govtId');
  if (!validateEnum(data.borrowerType, borrowerTypes, 'Type').valid) errors.push('borrowerType');
  if (data.email && !validateEmail(data.email).valid) errors.push('email');
  if (data.landline && !validateLandline(data.landline).valid) errors.push('landline');
  if (data.pan && !validatePAN(data.pan).valid) errors.push('pan');
  if (data.pinCode && !validatePinCode(data.pinCode).valid) errors.push('pinCode');
  return { valid: errors.length === 0, errors };
}

const validBorrower = {
  fullName: 'John Doe',
  phone: '9876543210',
  govtId: 'AADHAR123',
  borrowerType: 'individual',
  email: 'john@example.com',
  pan: 'ABCDE1234F',
  pinCode: '600001'
};

const invalidBorrower = {
  fullName: '',
  phone: '12345',
  govtId: '',
  borrowerType: 'invalid',
  email: 'not-email'
};

test('VAL-080: Valid borrower form passes', validateBorrowerForm(validBorrower).valid === true);
test('VAL-081: Invalid borrower form fails', validateBorrowerForm(invalidBorrower).valid === false);

// Staff form validation
function validateStaffForm(data) {
  const errors = [];
  if (!validateRequired(data.fullName, 'Full Name').valid) errors.push('fullName');
  if (!validatePhone(data.phone).valid) errors.push('phone');
  if (!validateEnum(data.role, roles, 'Role').valid) errors.push('role');
  if (!validateDate(data.joiningDate, 'Joining Date').valid) errors.push('joiningDate');
  if (data.password && !validatePassword(data.password).valid) errors.push('password');
  return { valid: errors.length === 0, errors };
}

const validStaff = {
  fullName: 'Jane Smith',
  phone: '9876543210',
  role: 'staff',
  joiningDate: '2024-01-01',
  password: 'password123'
};

test('VAL-082: Valid staff form passes', validateStaffForm(validStaff).valid === true);

// Repayment method form validation (conditional)
function validateRepaymentMethodForm(data) {
  const errors = [];
  if (!validateRequired(data.name, 'Name').valid) errors.push('name');
  if (!validateEnum(data.type, ['cash', 'upi', 'bank_transfer', 'cheque', 'custom'], 'Type').valid) errors.push('type');
  
  // Conditional: non-cash methods require bank details
  if (data.type && data.type !== 'cash') {
    if (!validateRequired(data.receivingBank, 'Bank').valid) errors.push('receivingBank');
    if (!validateRequired(data.accountNumber, 'Account').valid) errors.push('accountNumber');
    if (!validateIFSC(data.ifscCode).valid) errors.push('ifscCode');
  }
  
  return { valid: errors.length === 0, errors };
}

const validCashMethod = { name: 'Cash', type: 'cash' };
const validUPIMethod = { name: 'UPI', type: 'upi', receivingBank: 'SBI', accountNumber: '123', ifscCode: 'SBIN0001234' };
const invalidUPIMethod = { name: 'UPI', type: 'upi' }; // Missing bank details

test('VAL-083: Cash method - no bank details required', validateRepaymentMethodForm(validCashMethod).valid === true);
test('VAL-084: UPI method - with bank details', validateRepaymentMethodForm(validUPIMethod).valid === true);
test('VAL-085: UPI method - without bank details fails', validateRepaymentMethodForm(invalidUPIMethod).valid === false);

// ============================================================================
// SUMMARY
// ============================================================================

console.log('\n' + '='.repeat(60));
console.log('VALIDATION TEST SUMMARY');
console.log('='.repeat(60));
console.log(`✅ PASSED: ${results.passed}`);
console.log(`❌ FAILED: ${results.failed}`);
console.log(`📊 TOTAL:  ${results.passed + results.failed}`);
console.log(`📈 RATE:   ${((results.passed / (results.passed + results.failed)) * 100).toFixed(1)}%`);

if (results.errors.length > 0) {
  console.log('\nFailed Tests:');
  results.errors.forEach(e => console.log(`  - ${e}`));
}

console.log('='.repeat(60) + '\n');
