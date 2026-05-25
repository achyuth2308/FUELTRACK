const logger = require('../utils/logger');

function notFoundMiddleware(req, res) {
  return res.status(404).json({ success: false, message: 'Route not found' });
}

function errorMiddleware(error, req, res, next) {
  logger.error('Unhandled API error', {
    message: error.message,
    stack: error.stack,
    path: req.originalUrl
  });

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Internal server error'
  });
}

module.exports = {
  notFoundMiddleware,
  errorMiddleware
};
