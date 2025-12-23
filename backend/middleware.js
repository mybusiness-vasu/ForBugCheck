import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import winston from 'winston';

// Logger configuration
export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// Console logging in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}

// Rate limiter
export const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter rate limit for authentication endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 attempts per 15 minutes
  message: 'Too many login attempts, please try again later.',
});

// Request validation middleware
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.warn('Validation failed', { errors: errors.array(), path: req.path });
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  next();
};

// Borrower validation rules
export const borrowerValidation = [
  body('fullName').trim().notEmpty().withMessage('Full name is required').isLength({ max: 255 }),
  body('displayName').trim().notEmpty().withMessage('Display name is required').isLength({ max: 100 }),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('phone').trim().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
  body('landline').optional().matches(/^[0-9]{6,11}$/).withMessage('Invalid landline format'),
  body('email').optional().isEmail().withMessage('Invalid email format'),
  body('govtId').trim().notEmpty().withMessage('Government ID is required'),
  body('pan').optional().matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/).withMessage('Invalid PAN format'),
  body('gstNumber').optional().matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/).withMessage('Invalid GST format'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('pinCode').trim().matches(/^[0-9]{6}$/).withMessage('PIN code must be 6 digits'),
];

// Loan validation rules
export const loanValidation = [
  body('borrowerId').notEmpty().isInt().withMessage('Valid borrower ID is required'),
  body('loanTypeId').notEmpty().isInt().withMessage('Valid loan type ID is required'),
  body('principalAmount').isFloat({ min: 1000 }).withMessage('Principal amount must be at least 1000'),
  body('interestRate').isFloat({ min: 0, max: 100 }).withMessage('Interest rate must be between 0-100'),
  body('tenure').isInt({ min: 1 }).withMessage('Tenure must be at least 1'),
  body('repaymentFrequency').isIn(['daily', 'weekly', 'monthly']).withMessage('Invalid repayment frequency'),
  body('disbursementDate').isISO8601().withMessage('Invalid disbursement date'),
];

// Staff validation rules
export const staffValidation = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('role').isIn(['admin', 'manager', 'staff']).withMessage('Invalid role'),
  body('phone').matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
  body('email').optional().isEmail().withMessage('Invalid email'),
  body('joiningDate').isISO8601().withMessage('Invalid joining date'),
];

// Collection validation rules
export const collectionValidation = [
  body('loanId').notEmpty().isInt().withMessage('Valid loan ID is required'),
  body('collectedAmount').isFloat({ min: 0 }).withMessage('Collected amount must be positive'),
  body('payDate').isISO8601().withMessage('Invalid payment date'),
  body('paymentMode').notEmpty().withMessage('Payment mode is required'),
];

// Error handler middleware
export const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Don't expose internal errors in production
  if (process.env.NODE_ENV === 'production') {
    res.status(err.status || 500).json({
      error: 'An error occurred processing your request',
    });
  } else {
    res.status(err.status || 500).json({
      error: err.message,
      stack: err.stack,
    });
  }
};

// Request logger middleware
export const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('HTTP Request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
    });
  });
  
  next();
};

// Health check middleware
export const healthCheck = (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  });
};

export default {
  logger,
  apiLimiter,
  authLimiter,
  validateRequest,
  borrowerValidation,
  loanValidation,
  staffValidation,
  collectionValidation,
  errorHandler,
  requestLogger,
  healthCheck,
};
