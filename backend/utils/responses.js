/**
 * API Response Utilities
 * Standardizes all API responses according to API_CONTRACTS.md
 */

/**
 * Standard success response wrapper
 */
export function successResponse(data, message = 'Success', metadata = {}) {
  return {
    success: true,
    message,
    data,
    metadata: {
      timestamp: new Date().toISOString(),
      ...metadata
    }
  };
}

/**
 * Standard error response wrapper
 */
export function errorResponse(message, code, details = null, statusCode = 500) {
  return {
    success: false,
    error: {
      code,
      message,
      details,
      timestamp: new Date().toISOString()
    },
    statusCode
  };
}

/**
 * Paginated response wrapper
 */
export function paginatedResponse(data, page, limit, total, message = 'Success') {
  const totalPages = Math.ceil(total / limit);
  
  return {
    success: true,
    message,
    data,
    metadata: {
      timestamp: new Date().toISOString(),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }
  };
}

/**
 * Validation error response
 */
export function validationErrorResponse(errors) {
  return errorResponse(
    'Validation failed',
    'VALIDATION_ERROR',
    errors,
    400
  );
}

/**
 * Not found error response
 */
export function notFoundResponse(resource, id = null) {
  return errorResponse(
    `${resource} not found${id ? ` with ID: ${id}` : ''}`,
    'RESOURCE_NOT_FOUND',
    { resource, id },
    404
  );
}

/**
 * Conflict error response
 */
export function conflictResponse(field, value, message = null) {
  return errorResponse(
    message || `${field} already exists`,
    'RESOURCE_CONFLICT',
    { field, value },
    409
  );
}

/**
 * Unauthorized error response
 */
export function unauthorizedResponse(message = 'Unauthorized access') {
  return errorResponse(
    message,
    'UNAUTHORIZED',
    null,
    401
  );
}

/**
 * Forbidden error response
 */
export function forbiddenResponse(message = 'Access forbidden') {
  return errorResponse(
    message,
    'FORBIDDEN',
    null,
    403
  );
}

/**
 * Send standardized response
 */
export function sendResponse(res, responseData) {
  const statusCode = responseData.statusCode || (responseData.success ? 200 : 500);
  
  // Remove statusCode from response body if present
  const { statusCode: _, ...body } = responseData;
  
  return res.status(statusCode).json(body);
}
