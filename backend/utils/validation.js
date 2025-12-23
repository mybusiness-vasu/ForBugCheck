/**
 * Validation Utilities
 * Provides validation functions following canonical schema rules
 */

/**
 * Validation result builder
 */
class ValidationResult {
  constructor() {
    this.errors = [];
    this.isValid = true;
  }

  addError(field, message, value = null) {
    this.errors.push({ field, message, value });
    this.isValid = false;
  }

  getErrors() {
    return this.errors;
  }
}

/**
 * Validate required fields
 */
export function validateRequired(data, requiredFields) {
  const result = new ValidationResult();
  
  requiredFields.forEach(field => {
    if (data[field] === undefined || data[field] === null || data[field] === '') {
      result.addError(field, `${field} is required`);
    }
  });
  
  return result;
}

/**
 * Validate phone number (10 digits)
 */
export function validatePhone(phone) {
  const result = new ValidationResult();
  
  if (phone !== undefined && phone !== null && phone !== '' && !/^[0-9]{10}$/.test(phone)) {
    result.addError('phone', 'Phone must be exactly 10 digits', phone);
  }
  
  return result;
}

/**
 * Validate PIN code (6 digits)
 */
export function validatePinCode(pinCode) {
  const result = new ValidationResult();
  
  if (pinCode !== undefined && pinCode !== null && pinCode !== '' && !/^[0-9]{6}$/.test(pinCode)) {
    result.addError('pin_code', 'PIN code must be exactly 6 digits', pinCode);
  }
  
  return result;
}

/**
 * Validate email format
 */
export function validateEmail(email) {
  const result = new ValidationResult();
  
  if (email !== undefined && email !== null && email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    result.addError('email', 'Invalid email format', email);
  }
  
  return result;
}

/**
 * Validate enum value
 */
export function validateEnum(value, field, allowedValues) {
  const result = new ValidationResult();
  
  if (value !== undefined && value !== null && value !== '' && !allowedValues.includes(value)) {
    result.addError(
      field,
      `${field} must be one of: ${allowedValues.join(', ')}`,
      value
    );
  }
  
  return result;
}

/**
 * Validate numeric range
 */
export function validateRange(value, field, min, max) {
  const result = new ValidationResult();
  
  if (value !== undefined && value !== null && value !== '') {
    const num = parseFloat(value);
    
    if (isNaN(num)) {
      result.addError(field, `${field} must be a number`, value);
    } else if (num < min || num > max) {
      result.addError(field, `${field} must be between ${min} and ${max}`, value);
    }
  }
  
  return result;
}

/**
 * Validate positive number
 */
export function validatePositive(value, field) {
  const result = new ValidationResult();
  
  if (value !== undefined && value !== null && value !== '') {
    const num = parseFloat(value);
    
    if (isNaN(num)) {
      result.addError(field, `${field} must be a number`, value);
    } else if (num <= 0) {
      result.addError(field, `${field} must be greater than 0`, value);
    }
  }
  
  return result;
}

/**
 * Validate date format and range
 */
export function validateDate(dateStr, field, minDate = null, maxDate = null) {
  const result = new ValidationResult();
  
  if (dateStr !== undefined && dateStr !== null && dateStr !== '') {
    const date = new Date(dateStr);
    
    if (isNaN(date.getTime())) {
      result.addError(field, `${field} is not a valid date`, dateStr);
    } else {
      if (minDate && date < new Date(minDate)) {
        result.addError(field, `${field} cannot be before ${minDate}`, dateStr);
      }
      if (maxDate && date > new Date(maxDate)) {
        result.addError(field, `${field} cannot be after ${maxDate}`, dateStr);
      }
    }
  }
  
  return result;
}

/**
 * Validate PAN number (AAAAA9999A format)
 */
export function validatePAN(pan) {
  const result = new ValidationResult();
  
  if (pan !== undefined && pan !== null && pan !== '' && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)) {
    result.addError('pan', 'PAN must be in format: AAAAA9999A', pan);
  }
  
  return result;
}

/**
 * Validate GST number (22AAAAA0000A1Z5 format)
 */
export function validateGST(gst) {
  const result = new ValidationResult();
  
  if (gst !== undefined && gst !== null && gst !== '' && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gst)) {
    result.addError('gst_number', 'Invalid GST number format', gst);
  }
  
  return result;
}

/**
 * Combine multiple validation results
 */
export function combineValidations(...validations) {
  const result = new ValidationResult();
  
  validations.forEach(validation => {
    if (!validation.isValid) {
      result.errors.push(...validation.errors);
      result.isValid = false;
    }
  });
  
  return result;
}

/**
 * Validate borrower data
 */
export function validateBorrower(data, isUpdate = false) {
  // No required fields - allow any data
  return new ValidationResult();
}

/**
 * Validate loan data
 */
export function validateLoan(data, isUpdate = false) {
  // No required fields - allow any data
  return new ValidationResult();
}

/**
 * Validate collection data
 */
export function validateCollection(data) {
  // No required fields - allow any data
  return new ValidationResult();
}

/**
 * Validate loan type data
 */
export function validateLoanType(data, isUpdate = false) {
  // No required fields - allow any data
  return new ValidationResult();
}

export { ValidationResult };
