/**
 * ============================================================================
 * FILE: server/middleware/errorHandler.js
 * PURPOSE: Industry-standard centralized Express error & 404 handling
 *          middleware. Ensures consistent JSON error responses across all APIs.
 * ============================================================================
 */

/**
 * notFoundHandler - Catches requests to undefined routes and forwards a 404
 *                   error to the global error handler.
 */
function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

/**
 * errorHandler - Global Express error middleware (4 arguments).
 *                Formats Mongoose validation errors, CastErrors (invalid ObjectId),
 *                and unexpected server errors into clean JSON responses.
 */
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle invalid MongoDB ObjectId format cleanly as 400 Bad Request
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid resource ID format: ${err.value}`;
  }

  // Handle Mongoose schema validation failures
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  if (statusCode >= 500) {
    console.error(`[Error ${statusCode}] ${req.method} ${req.originalUrl}:`, err);
  }

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
