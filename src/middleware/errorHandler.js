/**
 * Global Error Handling Middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('API Error Encountered:', {
    message: err.message,
    status: err.status || 500,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });

  const statusCode = err.status || 500;
  
  // Custom message mapping for Database or system errors
  let message = err.message || 'An unexpected server error occurred';
  if (err.code && err.code.startsWith('ER_')) {
    message = 'A database error occurred while processing your request.';
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
