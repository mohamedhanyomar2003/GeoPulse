import { sendErrorResponse } from '../utils/apiResponse.js';

export const globalErrorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  const errors = err.errors || null;

  if (err.name === 'SequelizeUniqueConstraintError') {
    return sendErrorResponse(res, 'Data already exists', 409);
  }

  if (process.env.NODE_ENV === 'development') {
    console.error('🔥 Error:', err);
  }

  if (err.name === 'SequelizeValidationError') {
    return sendErrorResponse(res, 'Validation Error', 400, err.errors || null);
  }
  return sendErrorResponse(res, message, statusCode, err.errors || null);
};